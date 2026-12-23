// The two ways to hear a story: the phone's own voice, and a recording.
// Only one of them is heard at a time. src/services/narrator.js decides which.
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import * as Speech from 'expo-speech';

let turn = 0; // goes up with every start and stop, so late news from an old turn is ignored
let recording = null; // { url, player, busy, listener }
let audioReady = false;

function prepareAudio() {
  if (audioReady) return;
  audioReady = true;
  // Keep going with the screen locked, and also when the phone is set to silent.
  setAudioModeAsync({
    playsInSilentMode: true,
    shouldPlayInBackground: true,
    interruptionMode: 'doNotMix',
  }).catch(() => {
    audioReady = false;
  });
}

export function stopVoice() {
  turn += 1;
  Speech.stop();
  recording?.player.pause();
}

/**
 * Reads text with the phone's voice, starting at a letter.
 * onLetter gets the position of each word as it is spoken.
 */
export function speak({ text, from, rate, onLetter, onDone, onError }) {
  prepareAudio();
  stopVoice();
  const mine = turn;
  const ifCurrent = (action) => (value) => {
    if (mine === turn) action(value);
  };
  Speech.speak(text.slice(from), {
    language: 'en-US',
    rate,
    onBoundary: ifCurrent(({ charIndex }) => onLetter(from + charIndex)),
    onDone: ifCurrent(onDone),
    onError: ifCurrent(onError),
  });
}

/**
 * Plays a recording from a moment in it, with buttons on the lock screen.
 * Those buttons change it from outside the app, so onStatus also reports
 * whether it is playing: { ms, playing, finished }.
 */
export async function playRecording({ url, fromMs, rate, title, onStatus }) {
  prepareAudio();
  stopVoice();
  const mine = turn;

  if (recording?.url !== url) {
    closeRecording();
    recording = { url, player: createAudioPlayer(url) };
  }
  const current = recording;
  const { player } = current;
  current.busy = true; // reports from before the jump are out of date

  current.listener?.remove();
  current.listener = player.addListener('playbackStatusUpdate', (status) => {
    if (current.busy || !status.isLoaded) return;
    onStatus({
      ms: status.currentTime * 1000,
      // Waiting for the internet is not the same as being paused.
      playing: status.isBuffering ? null : status.playing,
      finished: status.didJustFinish,
    });
  });

  player.setActiveForLockScreen(
    true,
    { title, artist: 'StoryTime' },
    { showSeekBackward: true, showSeekForward: true },
  );
  await player.seekTo(fromMs / 1000);
  if (mine !== turn) return;
  player.setPlaybackRate(rate);
  player.play();
  current.busy = false;
}

/** Also takes the buttons off the lock screen. */
export function closeRecording() {
  if (!recording) return;
  recording.listener?.remove();
  recording.player.clearLockScreenControls();
  recording.player.remove();
  recording = null;
}
