/*
 * Subtitle Generation Service
 * Generates subtitles from video audio with timestamps
 */

import * as FileSystem from 'expo-file-system';
import { Audio } from 'expo-av';

export interface SubtitleSegment {
  start: number; // milliseconds
  end: number; // milliseconds
  text: string;
}

export interface SubtitleStyle {
  id: string;
  name: string;
  fontSize: number;
  fontWeight: 'normal' | 'bold' | '800';
  color: string;
  backgroundColor?: string;
  padding?: number;
  borderRadius?: number;
  textAlign: 'left' | 'center' | 'right';
  position: 'top' | 'center' | 'bottom';
  highlightColor?: string; // For word-by-word highlighting
}

export const SUBTITLE_STYLES: Record<string, SubtitleStyle> = {
  social: {
    id: 'social',
    name: 'Social',
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    backgroundColor: '#7C3AED',
    padding: 8,
    borderRadius: 8,
    textAlign: 'center',
    position: 'center',
    highlightColor: '#7C3AED',
  },
  yours: {
    id: 'yours',
    name: 'Yours',
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    position: 'bottom',
  },
  attention: {
    id: 'attention',
    name: 'Attention',
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFF00',
    backgroundColor: '#000000',
    padding: 12,
    textAlign: 'center',
    position: 'top',
  },
  classic: {
    id: 'classic',
    name: 'Classic',
    fontSize: 20,
    fontWeight: 'normal',
    color: '#FFFFFF',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 6,
    borderRadius: 4,
    textAlign: 'center',
    position: 'bottom',
  },
  retro: {
    id: 'retro',
    name: 'Retro',
    fontSize: 22,
    fontWeight: 'bold',
    color: '#00FFFF',
    backgroundColor: '#FF00FF',
    padding: 8,
    borderRadius: 0,
    textAlign: 'center',
    position: 'center',
  },
};

/**
 * Extract audio from video file
 */
export const extractAudioFromVideo = async (videoUri: string): Promise<string> => {
  try {
    // For now, we'll use the video file directly as Gemini can process video files
    // In production, you might want to extract audio separately
    return videoUri;
  } catch (error) {
    console.error('[SubtitleGenerator] Error extracting audio:', error);
    throw error;
  }
};

/**
 * Generate subtitles with timestamps from video
 */
export const generateSubtitlesFromVideo = async (
  videoUri: string,
  language: string = 'en',
  onProgress?: (progress: number) => void
): Promise<SubtitleSegment[]> => {
  try {
    const GOOGLE_API_KEY = process.env.EXPO_PUBLIC_VIBECODE_GOOGLE_API_KEY;
    if (!GOOGLE_API_KEY) {
      throw new Error('GOOGLE_API_KEY is not set');
    }

    onProgress?.(10);

    // Read the video file as base64
    const base64Video = await FileSystem.readAsStringAsync(videoUri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    onProgress?.(30);

    // Prepare the request body for Gemini with timestamp instructions
    const requestBody = {
      contents: [
        {
          parts: [
            {
              inline_data: {
                mime_type: 'video/mp4',
                data: base64Video,
              },
            },
            {
              text: `Transcribe the audio from this video in ${language}.

CRITICAL: Return ONLY a JSON array of subtitle segments with timestamps. Each segment should be 3-5 words maximum for readability.

Format EXACTLY as:
[
  {"start": 0, "end": 2000, "text": "Hello everyone"},
  {"start": 2000, "end": 4500, "text": "welcome to the video"}
]

Rules:
- "start" and "end" are in milliseconds
- Keep segments short (3-5 words max)
- Make segments natural and easy to read
- Ensure no overlap between segments
- Return ONLY the JSON array, no other text`,
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.1,
        topP: 0.95,
        topK: 20,
        maxOutputTokens: 4096,
      },
    };

    onProgress?.(50);

    // API call to Google Gemini
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent`,
      {
        method: 'POST',
        headers: {
          'x-goog-api-key': GOOGLE_API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      }
    );

    onProgress?.(80);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[SubtitleGenerator] Gemini API error:', errorText);
      throw new Error(`Subtitle generation failed: ${errorText}`);
    }

    const result = await response.json();
    const responseText = result.candidates?.[0]?.content?.parts?.[0]?.text ?? '';

    if (!responseText) {
      throw new Error('No response from Gemini');
    }

    // Parse the JSON response
    // Extract JSON array from response (handle markdown code blocks and edge cases)
    let jsonText = responseText.trim();

    // Remove markdown code blocks
    if (jsonText.startsWith('```')) {
      jsonText = jsonText.replace(/```json\n?/gi, '').replace(/```\n?/g, '');
    }

    // Trim again after removing code blocks
    jsonText = jsonText.trim();

    // Find the JSON array boundaries - look for [ and ]
    const startIndex = jsonText.indexOf('[');
    const endIndex = jsonText.lastIndexOf(']');

    if (startIndex === -1 || endIndex === -1 || endIndex <= startIndex) {
      console.error('[SubtitleGenerator] Could not find valid JSON array in response:', jsonText);
      throw new Error('Invalid response format - no JSON array found');
    }

    // Extract only the JSON array portion
    jsonText = jsonText.substring(startIndex, endIndex + 1);

    // Clean up common JSON issues
    // Remove trailing commas before closing brackets
    jsonText = jsonText.replace(/,\s*]/g, ']');
    // Remove trailing commas before closing braces
    jsonText = jsonText.replace(/,\s*}/g, '}');

    console.log('[SubtitleGenerator] Cleaned JSON:', jsonText.substring(0, 200) + '...');

    let segments: SubtitleSegment[];
    try {
      segments = JSON.parse(jsonText);
    } catch (parseError) {
      console.error('[SubtitleGenerator] JSON parse error:', parseError);
      console.error('[SubtitleGenerator] Raw JSON text:', jsonText);
      throw new Error('Failed to parse subtitle JSON');
    }

    // Validate and clean up segments
    if (!Array.isArray(segments)) {
      throw new Error('Response is not an array');
    }

    // Filter out invalid segments and ensure proper types
    segments = segments
      .filter(seg => seg && typeof seg.start === 'number' && typeof seg.end === 'number' && typeof seg.text === 'string')
      .map(seg => ({
        start: Math.max(0, Math.round(seg.start)),
        end: Math.max(0, Math.round(seg.end)),
        text: seg.text.trim(),
      }))
      .filter(seg => seg.text.length > 0 && seg.end > seg.start);

    onProgress?.(100);

    console.log('[SubtitleGenerator] Generated', segments.length, 'subtitle segments');
    return segments;
  } catch (error) {
    console.error('[SubtitleGenerator] Error generating subtitles:', error);
    throw error;
  }
};

/**
 * Get the active subtitle for a given time position
 */
export const getActiveSubtitle = (
  segments: SubtitleSegment[],
  positionMs: number
): SubtitleSegment | null => {
  return segments.find(seg => positionMs >= seg.start && positionMs < seg.end) || null;
};
