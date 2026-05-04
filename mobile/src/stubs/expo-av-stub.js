/**
 * Stub for expo-av — used when running in Expo Go SDK 55+
 * where the ExponentAV native module is no longer bundled.
 * Voice recording will show a friendly error instead of crashing.
 */

const unavailable = () => Promise.reject(new Error('Voice recording is not available in Expo Go. Use a development build.'));

export const Audio = {
  requestPermissionsAsync: async () => ({ status: 'denied', granted: false }),
  setAudioModeAsync: async () => {},
  RecordingOptionsPresets: {
    HIGH_QUALITY: {},
  },
  Recording: {
    createAsync: unavailable,
  },
};

export const Video = null;
export const AVPlaybackStatus = null;

export default { Audio };
