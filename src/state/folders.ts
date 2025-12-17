import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { v4 as uuidv4 } from "uuid";
import { useNotificationsStore } from "./notifications";

export interface Folder {
  id: string;
  name: string;
  createdAt: number;
  scriptIds: string[]; // Array of script IDs in this folder
}

interface FolderState {
  folders: Record<string, Folder>;
  createFolder: (name: string) => string;
  renameFolder: (folderId: string, newName: string) => void;
  deleteFolder: (folderId: string) => void;
  addScriptToFolder: (folderId: string, scriptId: string) => void;
  removeScriptFromFolder: (folderId: string, scriptId: string) => void;
  moveScriptToFolder: (scriptId: string, targetFolderId: string) => void;
  getScriptFolder: (scriptId: string) => Folder | null;
}

export const useFolderStore = create<FolderState>()(
  persist(
    (set, get) => ({
      folders: {},
      createFolder: (name) => {
        const id = uuidv4();
        set((s) => ({
          folders: {
            ...s.folders,
            [id]: { id, name, createdAt: Date.now(), scriptIds: [] },
          },
        }));
        return id;
      },
      renameFolder: (folderId, newName) => {
        set((s) => ({
          folders: {
            ...s.folders,
            [folderId]: { ...s.folders[folderId], name: newName },
          },
        }));
      },
      deleteFolder: (folderId) => {
        set((s) => {
          const folders = { ...s.folders };
          delete folders[folderId];
          return { folders };
        });
      },
      addScriptToFolder: (folderId, scriptId) => {
        set((s) => {
          const folder = s.folders[folderId];
          if (!folder) return s;

          // Remove script from any other folder first
          const folders = { ...s.folders };
          Object.values(folders).forEach((f) => {
            if (f.id !== folderId && f.scriptIds.includes(scriptId)) {
              f.scriptIds = f.scriptIds.filter((id) => id !== scriptId);
            }
          });

          // Add to target folder if not already there
          if (!folder.scriptIds.includes(scriptId)) {
            folders[folderId] = {
              ...folder,
              scriptIds: [...folder.scriptIds, scriptId],
            };

            // Send notification
            useNotificationsStore.getState().addNotification({
              type: 'project_update',
              title: 'Project Moved',
              message: `Project added to "${folder.name}" folder`,
              metadata: { folderId, scriptId },
            });
          }

          return { folders };
        });
      },
      removeScriptFromFolder: (folderId, scriptId) => {
        set((s) => {
          const folder = s.folders[folderId];
          if (!folder) return s;

          return {
            folders: {
              ...s.folders,
              [folderId]: {
                ...folder,
                scriptIds: folder.scriptIds.filter((id) => id !== scriptId),
              },
            },
          };
        });
      },
      moveScriptToFolder: (scriptId, targetFolderId) => {
        set((s) => {
          const folders = { ...s.folders };

          // Remove from all folders first
          Object.values(folders).forEach((f) => {
            f.scriptIds = f.scriptIds.filter((id) => id !== scriptId);
          });

          // Add to target folder if specified
          if (targetFolderId && folders[targetFolderId]) {
            folders[targetFolderId].scriptIds.push(scriptId);

            // Send notification
            useNotificationsStore.getState().addNotification({
              type: 'project_update',
              title: 'Project Moved',
              message: `Project moved to "${folders[targetFolderId].name}" folder`,
              metadata: { folderId: targetFolderId, scriptId },
            });
          } else if (!targetFolderId) {
            // Moved to home folder
            useNotificationsStore.getState().addNotification({
              type: 'project_update',
              title: 'Project Moved',
              message: 'Project moved to home folder',
              metadata: { scriptId },
            });
          }

          return { folders };
        });
      },
      getScriptFolder: (scriptId) => {
        const folders = get().folders;
        for (const folder of Object.values(folders)) {
          if (folder.scriptIds.includes(scriptId)) {
            return folder;
          }
        }
        return null;
      },
    }),
    {
      name: "folder-store",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ folders: s.folders }),
    }
  )
);
