import { create } from "zustand";
import {
  generateAIVideo,
  VideoGenerationOptions,
  VideoGenerationResult
} from "../services/videoGeneration";
import * as Notifications from "expo-notifications";
import * as VideoThumbnails from "expo-video-thumbnails";
import { useLibraryStore } from "./library";
import { useNotificationsStore } from "./notifications";

// Configure notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export interface VideoGenerationJob {
  id: string;
  prompt: string;
  voiceId: string;
  scriptText: string;
  avatarName?: string;
  voiceName?: string;
  scriptId?: string;
  placeholderTakeId?: string; // ID of the placeholder take in library
  stage: string;
  progress: number;
  status: 'generating' | 'completed' | 'failed';
  result?: VideoGenerationResult;
  error?: string;
  createdAt: number;
}

interface VideoGenerationState {
  jobs: Record<string, VideoGenerationJob>;
  currentJobId: string | null;
  addJob: (options: VideoGenerationOptions & {
    avatarName?: string;
    voiceName?: string;
    scriptId?: string;
  }) => string;
  updateJobProgress: (id: string, stage: string, progress: number) => void;
  completeJob: (id: string, result: VideoGenerationResult) => void;
  failJob: (id: string, error: string) => void;
  clearJob: (id: string) => void;
  getActiveJob: () => VideoGenerationJob | null;
}

export const useVideoGenerationStore = create<VideoGenerationState>((set, get) => ({
  jobs: {},
  currentJobId: null,

  addJob: (options) => {
    const id = `video-${Date.now()}`;

    console.log('=== VIDEO GENERATION JOB CREATED ===');
    console.log('Job ID:', id);
    console.log('Prompt:', options.prompt.substring(0, 100) + '...');
    console.log('Voice ID:', options.voiceId);
    console.log('Script Text:', options.scriptText);
    console.log('Script Language:', options.scriptLanguage);
    console.log('Avatar Name:', options.avatarName);
    console.log('Voice Name:', options.voiceName);
    console.log('===================================');

    // Create placeholder take if scriptId is provided
    let placeholderTakeId: string | undefined;
    if (options.scriptId) {
      const addRecording = useLibraryStore.getState().addRecording;
      placeholderTakeId = addRecording({
        scriptId: options.scriptId,
        uri: '', // Empty URI - will be updated when complete
        createdAt: Date.now(),
        durationMs: 0, // Will be updated when complete
        isVideo: true,
        notes: `Generating with ${options.avatarName || 'AI'}...`,
        customName: 'Generating...',
      });
    }

    const job: VideoGenerationJob = {
      id,
      prompt: options.prompt,
      voiceId: options.voiceId,
      scriptText: options.scriptText,
      avatarName: options.avatarName,
      voiceName: options.voiceName,
      scriptId: options.scriptId,
      placeholderTakeId,
      stage: 'Initializing...',
      progress: 0,
      status: 'generating',
      createdAt: Date.now(),
    };

    set((s) => ({
      jobs: { ...s.jobs, [id]: job },
      currentJobId: id,
    }));

    // Start generation in the background
    generateAIVideo(
      {
        prompt: options.prompt,
        voiceId: options.voiceId,
        scriptText: options.scriptText,
        scriptLanguage: options.scriptLanguage,
        size: options.size || '1280x720',
        seconds: options.seconds || 8,
      },
      (stage, progress) => {
        get().updateJobProgress(id, stage, progress || 0);
      }
    )
      .then((result) => {
        get().completeJob(id, result);

        // Add in-app notification
        const addNotification = useNotificationsStore.getState().addNotification;
        addNotification({
          type: 'ai_generation',
          title: 'AI Video Ready! 🎬',
          message: 'Your AI-generated video is complete and ready to view.',
          metadata: { jobId: id, videoUri: result.videoUri }
        });

        // Send system notification
        Notifications.scheduleNotificationAsync({
          content: {
            title: 'Video Ready! 🎬',
            body: 'Your AI-generated video is ready to view',
            sound: true,
            data: { jobId: id, videoUri: result.videoUri },
          },
          trigger: null, // Show immediately
        });
      })
      .catch((error) => {
        const errorMessage = error instanceof Error ? error.message : 'Failed to generate video';
        get().failJob(id, errorMessage);
        // Send error notification
        Notifications.scheduleNotificationAsync({
          content: {
            title: 'Video Generation Failed',
            body: errorMessage,
            sound: true,
            data: { jobId: id, error: errorMessage },
          },
          trigger: null,
        });
      });

    return id;
  },

  updateJobProgress: (id, stage, progress) => {
    set((s) => ({
      jobs: {
        ...s.jobs,
        [id]: s.jobs[id] ? { ...s.jobs[id], stage, progress } : s.jobs[id],
      },
    }));
  },

  completeJob: (id, result) => {
    const job = get().jobs[id];

    // Update the placeholder take with actual video data
    if (job?.placeholderTakeId && job.scriptId) {
      const removeRecording = useLibraryStore.getState().removeRecording;
      const addRecording = useLibraryStore.getState().addRecording;
      const updateScriptThumbnail = useLibraryStore.getState().updateScriptThumbnail;

      // Remove placeholder
      removeRecording(job.placeholderTakeId);

      // Generate thumbnail from video
      VideoThumbnails.getThumbnailAsync(result.videoUri, {
        time: 1000, // Extract frame at 1 second
      })
        .then(({ uri: thumbnailUri }) => {
          // Add real recording with thumbnail
          addRecording({
            scriptId: job.scriptId!,
            uri: result.videoUri,
            createdAt: Date.now(),
            durationMs: 8000, // Would need actual duration from video metadata
            isVideo: true,
            thumbnailUri,
            notes: `AI Generated: ${job.avatarName || 'Sora 2 Pro'}`,
          });

          // Update project thumbnail
          updateScriptThumbnail(job.scriptId!, thumbnailUri);
        })
        .catch((error) => {
          console.error('Error generating thumbnail:', error);
          // Fallback: Add recording without thumbnail
          addRecording({
            scriptId: job.scriptId!,
            uri: result.videoUri,
            createdAt: Date.now(),
            durationMs: 8000,
            isVideo: true,
            notes: `AI Generated: ${job.avatarName || 'Sora 2 Pro'}`,
          });
        });
    }

    set((s) => ({
      jobs: {
        ...s.jobs,
        [id]: s.jobs[id]
          ? { ...s.jobs[id], status: 'completed', result, progress: 100 }
          : s.jobs[id],
      },
    }));
  },

  failJob: (id, error) => {
    const job = get().jobs[id];

    // Remove placeholder take if generation failed
    if (job?.placeholderTakeId) {
      const removeRecording = useLibraryStore.getState().removeRecording;
      removeRecording(job.placeholderTakeId);
    }

    set((s) => ({
      jobs: {
        ...s.jobs,
        [id]: s.jobs[id]
          ? { ...s.jobs[id], status: 'failed', error }
          : s.jobs[id],
      },
    }));
  },

  clearJob: (id) => {
    set((s) => {
      const jobs = { ...s.jobs };
      delete jobs[id];
      return {
        jobs,
        currentJobId: s.currentJobId === id ? null : s.currentJobId,
      };
    });
  },

  getActiveJob: () => {
    const state = get();
    if (!state.currentJobId) return null;
    return state.jobs[state.currentJobId] || null;
  },
}));
