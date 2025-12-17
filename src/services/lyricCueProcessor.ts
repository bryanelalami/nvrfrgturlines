export interface InputObject {
  raw_text: string;
  language: string;
  tone: "professional" | "friendly" | "persuasive" | "confident" | "inspiring";
  target_duration_seconds: number;
  reading_speed_wpm: number;
  features: {
    insert_pauses: boolean;
    insert_emphasis: boolean;
  };
}

export interface ScriptLine {
  id: string;
  text: string;
  cues: string[];
  emphasis: Array<{ start: number; end: number }>;
  duration_hint_ms: number;
}

export interface OutputScript {
  version: string;
  language: string;
  read_time: { estimated_seconds: number };
  mood: {
    label: "motivational" | "serious" | "romantic" | "chill" | "urgent" | "celebratory";
    palette: {
      stops: Array<{ hex: string; pos: number }>;
      animation: "none" | "slow" | "lively";
    };
  };
  script: ScriptLine[];
}

export class LyricCueProcessor {
  private static readonly MOOD_PALETTES = {
    motivational: {
      stops: [
        { hex: "#FF7A59", pos: 0 },
        { hex: "#FFB199", pos: 1 }
      ],
      animation: "slow" as const
    },
    serious: {
      stops: [
        { hex: "#2C3E50", pos: 0 },
        { hex: "#4A6741", pos: 1 }
      ],
      animation: "none" as const
    },
    romantic: {
      stops: [
        { hex: "#FF6B9D", pos: 0 },
        { hex: "#C44569", pos: 1 }
      ],
      animation: "slow" as const
    },
    chill: {
      stops: [
        { hex: "#74B9FF", pos: 0 },
        { hex: "#0984E3", pos: 1 }
      ],
      animation: "slow" as const
    },
    urgent: {
      stops: [
        { hex: "#E17055", pos: 0 },
        { hex: "#D63031", pos: 1 }
      ],
      animation: "lively" as const
    },
    celebratory: {
      stops: [
        { hex: "#FDCB6E", pos: 0 },
        { hex: "#E84393", pos: 1 }
      ],
      animation: "lively" as const
    }
  };

  static totalDuration(script: OutputScript): number {
    return script.script.reduce((sum, l) => sum + l.duration_hint_ms, 0);
  }

  static cumulativeDurations(script: OutputScript): number[] {
    const arr: number[] = [];
    let acc = 0;
    for (const l of script.script) {
      arr.push(acc);
      acc += l.duration_hint_ms;
    }
    return arr;
  }

  static processText(input: InputObject): OutputScript {
    const words = input.raw_text.trim().split(/\s+/);
    const totalWords = words.length;
    
    // Calculate estimated reading time
    const estimatedSeconds = Math.round((totalWords / input.reading_speed_wpm) * 60);
    
    // Determine mood based on tone
    const mood = this.determineMood(input.tone);
    
    // Break text into lines (6-12 words each)
    const lines = this.breakIntoLines(words, input.features);
    
    // Create script lines with timing
    const script = lines.map((line, index) => {
      const lineWords = line.text.split(/\s+/).length;
      const lineDurationMs = Math.round((lineWords / input.reading_speed_wpm) * 60 * 1000);
      
      return {
        id: `l${index + 1}`,
        text: line.text,
        cues: line.cues,
        emphasis: line.emphasis,
        duration_hint_ms: lineDurationMs
      };
    });

    return {
      version: "1.0",
      language: input.language,
      read_time: { estimated_seconds: estimatedSeconds },
      mood: {
        label: mood,
        palette: this.MOOD_PALETTES[mood]
      },
      script
    };
  }

  private static determineMood(tone: string): "motivational" | "serious" | "romantic" | "chill" | "urgent" | "celebratory" {
    switch (tone) {
      case "inspiring":
      case "confident":
        return "motivational";
      case "professional":
        return "serious";
      case "friendly":
        return "chill";
      case "persuasive":
        return "urgent";
      default:
        return "motivational";
    }
  }

  private static breakIntoLines(words: string[], features: { insert_pauses: boolean; insert_emphasis: boolean }) {
    const lines: Array<{ text: string; cues: string[]; emphasis: Array<{ start: number; end: number }> }> = [];
    let currentLine: string[] = [];
    
    for (let i = 0; i < words.length; i++) {
      currentLine.push(words[i]);
      
      // Check if we should break the line (6-12 words, or natural pause points)
      const shouldBreak = 
        currentLine.length >= 12 || 
        (currentLine.length >= 6 && this.isNaturalBreakPoint(words[i])) ||
        i === words.length - 1;
      
      if (shouldBreak) {
        const lineText = currentLine.join(" ");
        const cues: string[] = [];
        const emphasis: Array<{ start: number; end: number }> = [];
        
        // Add pause if enabled and not the last line
        if (features.insert_pauses && i < words.length - 1) {
          cues.push("[PAUSE]");
        }
        
        // Add emphasis if enabled (1-2 words per line)
        if (features.insert_emphasis) {
          const emphasisWords = this.findEmphasisWords(currentLine);
          if (emphasisWords.length > 0) {
            const startPos = lineText.indexOf(emphasisWords[0]);
            const endPos = startPos + emphasisWords.join(" ").length;
            emphasis.push({ start: startPos, end: endPos });
          }
        }
        
        lines.push({ text: lineText, cues, emphasis });
        currentLine = [];
      }
    }
    
    return lines;
  }

  private static isNaturalBreakPoint(word: string): boolean {
    // Check for punctuation that indicates natural pauses
    return /[,.;:!?]$/.test(word) || 
           /^(and|but|or|so|then|now|however|therefore|meanwhile)$/i.test(word);
  }

  private static findEmphasisWords(words: string[]): string[] {
    // Find important words to emphasize (adjectives, strong verbs, key nouns)
    const importantWords = words.filter(word => 
      /^(new|great|amazing|important|critical|essential|powerful|strong|best|perfect|incredible|outstanding)$/i.test(word) ||
      /^(achieve|create|build|transform|inspire|motivate|succeed|win|excel|master)$/i.test(word) ||
      word.length > 6 // Longer words tend to be more important
    );
    
    // Return 1-2 most important words
    return importantWords.slice(0, 2);
  }
}