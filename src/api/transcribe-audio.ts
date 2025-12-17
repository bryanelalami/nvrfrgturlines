/*
IMPORTANT NOTICE: DO NOT REMOVE
This is a custom audio transcription service using Google Gemini API.
You can use this function to transcribe audio files, and it will return the text of the audio file.
*/

import * as FileSystem from 'expo-file-system';

/**
 * Transcribe an audio file using Google Gemini
 * @param localAudioUri - The local URI of the audio file to transcribe. Obtained via the expo-av library.
 * @returns The text of the audio file
 */
export const transcribeAudio = async (localAudioUri: string) => {
  try {
    const GOOGLE_API_KEY = process.env.EXPO_PUBLIC_VIBECODE_GOOGLE_API_KEY;
    if (!GOOGLE_API_KEY) {
      throw new Error("GOOGLE_API_KEY is not set");
    }

    // Read the audio file as base64
    const base64Audio = await FileSystem.readAsStringAsync(localAudioUri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    // Prepare the request body for Gemini
    const requestBody = {
      contents: [
        {
          parts: [
            {
              inline_data: {
                mime_type: "audio/m4a",
                data: base64Audio,
              },
            },
            {
              text: "Transcribe this audio file. Return ONLY the transcribed text, without any additional commentary or formatting.",
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.1,
        topP: 0.95,
        topK: 20,
        maxOutputTokens: 2048,
      },
    };

    // API call to Google Gemini
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent`,
      {
        method: "POST",
        headers: {
          "x-goog-api-key": GOOGLE_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("[Transcribe] Gemini API error:", errorText);
      throw new Error(`Transcription failed: ${errorText}`);
    }

    const result = await response.json();
    const transcribedText = result.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

    if (!transcribedText) {
      throw new Error("No transcription returned from Gemini");
    }

    console.log("[Transcribe] Successfully transcribed audio with Gemini");
    return transcribedText.trim();
  } catch (error) {
    console.error("[Transcribe] Transcription error:", error);
    throw error;
  }
};
