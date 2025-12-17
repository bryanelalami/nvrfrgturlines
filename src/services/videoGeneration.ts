import * as FileSystem from 'expo-file-system';

export interface VideoGenerationOptions {
  prompt: string;
  voiceId: string;
  scriptText: string;
  scriptLanguage?: string;
  size?: '720x1280' | '1280x720' | '1024x1792' | '1792x1024';
  seconds?: 4 | 8 | 12;
}

export interface VideoGenerationJob {
  id: string;
  status: 'queued' | 'in_progress' | 'completed' | 'failed';
  progress: number | null;
  model: string;
  seconds: string;
  size: string;
}

export interface VideoGenerationResult {
  jobId: string;
  videoUri: string;
  audioUri: string;
}

/**
 * Generate speech audio using ElevenLabs TTS
 */
export async function generateSpeech(
  text: string,
  voiceId: string,
  language: string = 'en'
): Promise<string> {
  console.log('=== ELEVENLABS TTS ===');
  console.log('Script Text Length:', text.length);
  console.log('Script Text Preview:', text.substring(0, 200));
  console.log('Voice ID:', voiceId);
  console.log('Language:', language);
  console.log('=====================');

  const fileUri = FileSystem.documentDirectory + `speech-${Date.now()}.mp3`;
  const apiUrl = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`;

  // Use multilingual model for non-English languages
  const modelId = language === 'en' ? 'eleven_flash_v2_5' : 'eleven_multilingual_v2';

  const requestBody = {
    text,
    model_id: modelId,
    voice_settings: {
      stability: 0.5,
      similarity_boost: 0.75,
      style: 0.0,
      use_speaker_boost: true,
    },
  };

  console.log('ElevenLabs Request Body:', JSON.stringify(requestBody, null, 2));

  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'xi-api-key': process.env.EXPO_PUBLIC_VIBECODE_ELEVENLABS_API_KEY!,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    throw new Error('Failed to generate speech: ' + await response.text());
  }

  const blob = await response.blob();
  const reader = new FileReader();

  return new Promise((resolve, reject) => {
    reader.onloadend = async () => {
      try {
        const base64 = String(reader.result).split(',')[1];
        await FileSystem.writeAsStringAsync(fileUri, base64, {
          encoding: FileSystem.EncodingType.Base64,
        });
        resolve(fileUri);
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * Create a Sora-2 Pro video generation job
 * Note: Sora videos come with embedded audio. We request "silent" video but
 * Sora may still generate audio. The ElevenLabs audio will be played separately.
 */
export async function createVideoJob(
  prompt: string,
  options: {
    size?: '720x1280' | '1280x720' | '1024x1792' | '1792x1024';
    seconds?: 4 | 8 | 12;
  } = {}
): Promise<VideoGenerationJob> {
  const form = new FormData();
  form.append('model', 'sora-2-pro');
  // Request silent/muted video by adding to prompt
  form.append('prompt', `${prompt} Silent video, no audio, muted.`);
  form.append('size', options.size || '720x1280'); // Default to portrait mode
  form.append('seconds', String(options.seconds || 8));

  const createRes = await fetch('https://api.openai.com/v1/videos', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer ' + process.env.EXPO_PUBLIC_VIBECODE_OPENAI_API_KEY!,
    },
    body: form,
  });

  if (!createRes.ok) {
    const errorText = await createRes.text();
    let errorMessage = `Failed to create video job (${createRes.status}): ${errorText}`;

    try {
      const errorJson = JSON.parse(errorText);
      if (errorJson.error?.message) {
        errorMessage = `OpenAI API error: ${errorJson.error.message}`;
      }
    } catch {
      // If parsing fails, use the raw error text
    }

    throw new Error(errorMessage);
  }

  return await createRes.json();
}

/**
 * Poll the status of a video generation job
 */
export async function pollVideoStatus(
  jobId: string,
  onProgress?: (progress: number | null) => void
): Promise<VideoGenerationJob> {
  let job: VideoGenerationJob;
  let retryCount = 0;
  const maxRetries = 3;

  while (true) {
    try {
      const statusRes = await fetch(`https://api.openai.com/v1/videos/${jobId}`, {
        headers: {
          'Authorization': 'Bearer ' + process.env.EXPO_PUBLIC_VIBECODE_OPENAI_API_KEY!,
        },
      });

      if (!statusRes.ok) {
        const errorText = await statusRes.text();
        let errorMessage = `OpenAI API error (${statusRes.status}): ${errorText}`;

        try {
          const errorJson = JSON.parse(errorText);
          if (errorJson.error?.message) {
            errorMessage = `OpenAI API error: ${errorJson.error.message}`;
          }
        } catch {
          // If parsing fails, use the raw error text
        }

        // Retry on server errors (5xx)
        if (statusRes.status >= 500 && retryCount < maxRetries) {
          retryCount++;
          console.log(`Server error, retrying... (${retryCount}/${maxRetries})`);
          await new Promise((r) => setTimeout(r, 5000));
          continue;
        }

        throw new Error(errorMessage);
      }

      job = await statusRes.json();

      // Reset retry count on successful response
      retryCount = 0;

      // Call progress callback if provided
      if (onProgress && job.progress !== null) {
        onProgress(job.progress);
      }

      // Check if job is complete
      if (job.status === 'completed' || job.status === 'failed') {
        break;
      }

      // Wait 2 seconds before polling again
      await new Promise((r) => setTimeout(r, 2000));
    } catch (error) {
      if (retryCount >= maxRetries) {
        throw error;
      }
      // If it's a network error, retry
      console.log(`Network error, retrying... (${retryCount}/${maxRetries})`);
      retryCount++;
      await new Promise((r) => setTimeout(r, 5000));
    }
  }

  if (job.status !== 'completed') {
    throw new Error(`Video generation failed. The OpenAI API reported a problem with the video job.`);
  }

  return job;
}

/**
 * Download the generated video
 */
export async function downloadVideo(jobId: string): Promise<string> {
  const contentRes = await fetch(`https://api.openai.com/v1/videos/${jobId}/content`, {
    headers: {
      'Authorization': 'Bearer ' + process.env.EXPO_PUBLIC_VIBECODE_OPENAI_API_KEY!,
    },
  });

  if (!contentRes.ok) {
    const errorText = await contentRes.text();
    let errorMessage = `Failed to download video (${contentRes.status}): ${errorText}`;

    try {
      const errorJson = JSON.parse(errorText);
      if (errorJson.error?.message) {
        errorMessage = `OpenAI API error: ${errorJson.error.message}`;
      }
    } catch {
      // If parsing fails, use the raw error text
    }

    throw new Error(errorMessage);
  }

  const blob = await contentRes.blob();
  const reader = new FileReader();

  const fileUri = FileSystem.documentDirectory + `sora2pro-video-${jobId}.mp4`;

  return new Promise((resolve, reject) => {
    reader.onloadend = async () => {
      try {
        const base64 = String(reader.result).split(',')[1];
        await FileSystem.writeAsStringAsync(fileUri, base64, {
          encoding: FileSystem.EncodingType.Base64,
        });
        resolve(fileUri);
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * Generate a complete AI video with voice narration
 * This is the main function to use
 */
export async function generateAIVideo(
  options: VideoGenerationOptions,
  onProgress?: (stage: string, progress?: number) => void
): Promise<VideoGenerationResult> {
  console.log('=== GENERATE AI VIDEO START ===');
  console.log('Options:', {
    prompt: options.prompt.substring(0, 100) + '...',
    voiceId: options.voiceId,
    scriptText: options.scriptText,
    scriptLanguage: options.scriptLanguage,
    size: options.size,
    seconds: options.seconds,
  });
  console.log('===============================');

  try {
    // Step 1: Generate speech audio
    onProgress?.('Generating voice narration...', 0);
    const audioUri = await generateSpeech(
      options.scriptText,
      options.voiceId,
      options.scriptLanguage || 'en'
    );
    onProgress?.('Voice narration complete', 20);

    // Step 2: Create video job
    onProgress?.('Starting video generation...', 25);
    const job = await createVideoJob(options.prompt, {
      size: options.size,
      seconds: options.seconds,
    });
    onProgress?.('Video generation in progress...', 30);

    // Step 3: Poll for completion
    const completedJob = await pollVideoStatus(job.id, (videoProgress) => {
      if (videoProgress !== null) {
        // Map video progress (0-100) to overall progress (30-70)
        const overallProgress = 30 + (videoProgress * 0.40);
        onProgress?.('Generating video...', overallProgress);
      }
    });
    onProgress?.('Video generation complete', 70);

    // Step 4: Download video
    onProgress?.('Downloading video...', 75);
    const videoUri = await downloadVideo(completedJob.id);
    onProgress?.('Complete!', 100);

    return {
      jobId: completedJob.id,
      videoUri,
      audioUri,
    };
  } catch (error) {
    console.error('Error generating AI video:', error);
    throw error;
  }
}
