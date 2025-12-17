import * as FileSystem from "expo-file-system";
import { Audio } from "expo-av";

export interface StartResult {
  stop: () => Promise<{ uri: string; durationMs: number; sizeBytes?: number }>;
}

export async function ensurePermissions(): Promise<{ status: string }> {
  const perm = await Audio.requestPermissionsAsync();
  return { status: perm.status };
}

export async function startRecording(scriptId: string): Promise<StartResult> {
  await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true, staysActiveInBackground: false });
  const recording = new Audio.Recording();
  // @ts-ignore newer API preset
  await recording.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
  await recording.startAsync();

  return {
    stop: async () => {
      try {
        await recording.stopAndUnloadAsync();
      } catch {
        // Ignore errors when stopping recording
      }
      const uri = recording.getURI() || "";
      let durationMs = 0;
      try {
        // @ts-ignore private property
        durationMs = recording._finalDurationMillis || 0;
      } catch {
        // Ignore errors when accessing duration
      }

      const dir = FileSystem.documentDirectory + `records/${scriptId}/`;
      await FileSystem.makeDirectoryAsync(dir, { intermediates: true }).catch(() => {
        // Ignore errors when creating directory
      });
      const filename = `rec_${Date.now()}.m4a`;
      const finalUri = dir + filename;
      if (uri) {
        await FileSystem.moveAsync({ from: uri, to: finalUri }).catch(async () => {
          await FileSystem.copyAsync({ from: uri, to: finalUri });
        });
      }
      let sizeBytes: number | undefined;
      try {
        const info: any = await FileSystem.getInfoAsync(finalUri);
        sizeBytes = info.size as number | undefined;
      } catch {
        // Ignore errors when getting file size
      }
      return { uri: finalUri, durationMs, sizeBytes };
    },
  };
}
