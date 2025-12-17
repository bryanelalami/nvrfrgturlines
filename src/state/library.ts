import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { OutputScript } from "../services/lyricCueProcessor";
import { v4 as uuidv4 } from "uuid";
import { useNotificationsStore } from "./notifications";
import { SubtitleSegment } from "../services/subtitleGenerator";

export interface ScriptEntry {
  id: string;
  title: string;
  createdAt: number;
  script: OutputScript;
  readingSpeed: number;
  tone: string;
  thumbnailUri?: string;
}

export interface CaptionSegment {
  id: string;
  text: string;
  startMs: number;
  endMs: number;
}

export interface CaptionStyle {
  id: string;
  name: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: 'normal' | 'bold' | 'black';
  textTransform: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
  textAlign: 'left' | 'center' | 'right';
  colors: string[]; // gradient colors
  backgroundColor?: string;
  backgroundOpacity?: number;
  textShadow: boolean;
  position: 'top' | 'center' | 'bottom';
  animation?: 'fade' | 'slide' | 'zoom';
}

export interface RecordingEntry {
  id: string;
  scriptId: string;
  uri: string;
  createdAt: number;
  durationMs: number;
  sizeBytes?: number;
  notes?: string;
  isVideo?: boolean;
  thumbnailUri?: string;
  customName?: string;
  // Caption data
  transcription?: CaptionSegment[];
  selectedCaptionStyle?: string; // caption style ID
  // Subtitle data
  subtitles?: {
    segments: SubtitleSegment[];
    style: string;
    language: string;
  };
}

interface LibraryState {
  scripts: Record<string, ScriptEntry>;
  recordings: Record<string, RecordingEntry>;
  activeScriptId: string | null;
  upsertScript: (script: OutputScript, meta: { readingSpeed: number; tone: string; title?: string; id?: string }) => string;
  updateScriptThumbnail: (scriptId: string, thumbnailUri: string) => void;
  renameScript: (scriptId: string, newTitle: string) => void;
  deleteScript: (scriptId: string) => void;
  setActiveScript: (id: string | null) => void;
  addRecording: (rec: Omit<RecordingEntry, "id">) => string;
  removeRecording: (id: string) => void;
  renameTake: (id: string, customName: string) => void;
  updateRecordingTranscription: (id: string, transcription: CaptionSegment[]) => void;
  updateRecordingCaptionStyle: (id: string, styleId: string) => void;
  updateRecordingUri: (id: string, newUri: string, durationMs: number) => void;
  updateRecordingThumbnail: (id: string, thumbnailUri: string) => void;
  updateRecordingSubtitles: (id: string, subtitles: { segments: SubtitleSegment[]; style: string; language: string }) => void;
  getRecordingsByScript: (scriptId: string) => RecordingEntry[];
}

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set, get) => ({
      scripts: {},
      recordings: {},
      activeScriptId: null,
      upsertScript: (script, meta) => {
        const id = meta.id || uuidv4();
        const title = meta.title || script.script[0]?.text?.slice(0, 60) || "Untitled";
        const isNewScript = !meta.id; // Check if this is a new script creation

        set((s) => ({
          scripts: {
            ...s.scripts,
            [id]: { id, title, createdAt: Date.now(), script, readingSpeed: meta.readingSpeed, tone: meta.tone },
          },
        }));

        // Send notification for new scripts only
        if (isNewScript) {
          useNotificationsStore.getState().addNotification({
            type: 'project_update',
            title: 'New Project Created',
            message: `"${title}" has been created and is ready to use`,
            metadata: { scriptId: id },
          });
        }

        return id;
      },
      updateScriptThumbnail: (scriptId, thumbnailUri) => {
        set((s) => ({
          scripts: {
            ...s.scripts,
            [scriptId]: { ...s.scripts[scriptId], thumbnailUri },
          },
        }));
      },
      renameScript: (scriptId, newTitle) => {
        set((s) => ({
          scripts: {
            ...s.scripts,
            [scriptId]: { ...s.scripts[scriptId], title: newTitle },
          },
        }));
      },
      deleteScript: (scriptId) => {
        set((s) => {
          const scripts = { ...s.scripts };
          delete scripts[scriptId];
          // Also delete all recordings associated with this script
          const recordings = { ...s.recordings };
          Object.keys(recordings).forEach((recId) => {
            if (recordings[recId].scriptId === scriptId) {
              delete recordings[recId];
            }
          });
          return { scripts, recordings, activeScriptId: s.activeScriptId === scriptId ? null : s.activeScriptId } as Partial<LibraryState>;
        });
      },
      setActiveScript: (id) => set({ activeScriptId: id }),
      addRecording: (rec) => {
        const id = uuidv4();
        set((s) => ({ recordings: { ...s.recordings, [id]: { id, ...rec } } }));

        // Send notification for new recording
        const scriptTitle = get().scripts[rec.scriptId]?.title || 'a project';
        useNotificationsStore.getState().addNotification({
          type: 'project_update',
          title: 'New Take Recorded',
          message: `A new take has been recorded for "${scriptTitle}"`,
          metadata: { recordingId: id, scriptId: rec.scriptId },
        });

        return id;
      },
      removeRecording: (id) => set((s) => {
        const r = { ...s.recordings };
        const recording = r[id];
        const scriptId = recording?.scriptId;
        delete r[id];

        // Check if this was the last recording for the script
        if (scriptId) {
          const remainingRecordings = Object.values(r).filter((rec) => rec.scriptId === scriptId);
          if (remainingRecordings.length === 0) {
            // No more recordings for this script, remove the thumbnail
            const scripts = { ...s.scripts };
            if (scripts[scriptId]) {
              scripts[scriptId] = { ...scripts[scriptId], thumbnailUri: undefined };
            }
            return { recordings: r, scripts } as Partial<LibraryState>;
          }
        }

        return { recordings: r } as Partial<LibraryState>;
      }),
      renameTake: (id, customName) => set((s) => ({
        recordings: {
          ...s.recordings,
          [id]: { ...s.recordings[id], customName },
        },
      })),
      updateRecordingTranscription: (id, transcription) => set((s) => ({
        recordings: {
          ...s.recordings,
          [id]: { ...s.recordings[id], transcription },
        },
      })),
      updateRecordingCaptionStyle: (id, styleId) => set((s) => ({
        recordings: {
          ...s.recordings,
          [id]: { ...s.recordings[id], selectedCaptionStyle: styleId },
        },
      })),
      updateRecordingUri: (id, newUri, durationMs) => set((s) => ({
        recordings: {
          ...s.recordings,
          [id]: { ...s.recordings[id], uri: newUri, durationMs },
        },
      })),
      updateRecordingThumbnail: (id, thumbnailUri) => set((s) => ({
        recordings: {
          ...s.recordings,
          [id]: { ...s.recordings[id], thumbnailUri },
        },
      })),
      updateRecordingSubtitles: (id, subtitles) => set((s) => ({
        recordings: {
          ...s.recordings,
          [id]: { ...s.recordings[id], subtitles },
        },
      })),
      getRecordingsByScript: (scriptId) => Object.values(get().recordings).filter((r) => r.scriptId === scriptId).sort((a,b)=>b.createdAt-a.createdAt),
    }),
    {
      name: "library-store",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ scripts: s.scripts, recordings: s.recordings, activeScriptId: s.activeScriptId }),
    }
  )
);
