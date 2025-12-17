import { getOpenAITextResponse } from "./chat-service";
import { searchWeb, formatSearchResultsForAI } from "./web-search";

export interface GenerateParams {
  idea: string;
  tone: "professional" | "friendly" | "persuasive" | "confident" | "inspiring";
  language: string;
  targetDurationSec: number; // desired read time
  readingSpeedWpm: number;
  useLiveData?: boolean; // Enable web search for live data
}

/**
 * Detect if the topic likely needs live/current data
 */
function topicNeedsLiveData(topic: string): boolean {
  const liveDataKeywords = [
    // Sports
    "score", "scores", "game", "games", "match", "matches", "championship", "league",
    "soccer", "football", "basketball", "baseball", "hockey", "tennis", "golf",
    "nba", "nfl", "mlb", "nhl", "premier league", "la liga", "champions league",
    "world cup", "playoffs", "finals", "tournament",
    // News & Current Events
    "news", "latest", "recent", "today", "yesterday", "this week", "current",
    "breaking", "update", "updates", "happening",
    // Markets & Finance
    "stock", "stocks", "market", "price", "bitcoin", "crypto", "cryptocurrency",
    // Weather
    "weather", "forecast", "temperature",
    // General current info
    "2024", "2025", "right now", "currently"
  ];

  const lowerTopic = topic.toLowerCase();
  return liveDataKeywords.some(keyword => lowerTopic.includes(keyword));
}

/**
 * Generate teleprompter text with optional live data from the web
 */
export async function generateTeleprompterText(params: GenerateParams): Promise<string> {
  const { idea, tone, language, targetDurationSec, readingSpeedWpm, useLiveData } = params;
  const clampedSec = Math.max(20, Math.min(300, targetDurationSec || 60));
  const targetWords = Math.max(80, Math.min(450, Math.round((readingSpeedWpm * clampedSec) / 60)));

  // Determine if we should fetch live data
  const shouldFetchLiveData = useLiveData ?? topicNeedsLiveData(idea);

  let liveDataContext = "";

  if (shouldFetchLiveData) {
    console.log("🌐 [GenerateTeleprompter] Fetching live data for topic...");
    try {
      const searchResults = await searchWeb(idea, 5);
      liveDataContext = formatSearchResultsForAI(searchResults);
      console.log("🌐 [GenerateTeleprompter] Live data fetched successfully");
    } catch (error) {
      console.warn("🌐 [GenerateTeleprompter] Failed to fetch live data:", error);
    }
  }

  const system = `You are a world-class speechwriter. Output plain text only. Short, conversational sentences. No bullets, markdown, stage directions, or special tokens. Use the requested tone.${
    liveDataContext
      ? " You have access to current live data - use it to make the script accurate and up-to-date. Include specific facts, names, scores, or details from the live data."
      : ""
  }`;

  const user = `Write a speakable script in ${language}. Topic: ${idea}. Tone: ${tone}. Aim for about ${targetWords} words across 10-16 short sentences. Keep it natural and human. Avoid headings or lists.${
    liveDataContext
      ? `\n\nIMPORTANT: Use the following live data to make your script accurate and current:\n\n${liveDataContext}`
      : ""
  }`;

  const res = await getOpenAITextResponse(
    [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    { model: "gpt-4o", temperature: 0.7, maxTokens: 1200 }
  );

  const text = (res.content || "").trim();
  return text.length > 0 ? text : "Here is a brief introduction to get started.";
}

/**
 * Generate teleprompter text with guaranteed live data
 * Use this when the user explicitly requests current information
 */
export async function generateTeleprompterTextWithLiveData(params: Omit<GenerateParams, 'useLiveData'>): Promise<string> {
  return generateTeleprompterText({ ...params, useLiveData: true });
}
