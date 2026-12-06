// The Keeper's Lamp — sound, synthesized and nothing else: no audio files,
// no network, just a few WebAudio tones. The context only starts on a player's
// first gesture (a browser will not let it start before that), and every sound
// is short enough to be done before the next click lands.

/** The little tunes the game plays, each a list of [frequency, seconds]. */
const TUNES = {
  click: [[660, 0.06]],
  step: [[220, 0.03]],
  pickup: [[523, 0.09], [784, 0.14]],
  unlock: [[392, 0.08], [523, 0.08], [659, 0.16]],
  lamp: [[330, 0.12], [415, 0.12], [494, 0.12], [659, 0.3]],
  wrong: [[196, 0.12], [165, 0.16]],
};

/** Build the sound player. It stays silent until `unlock()` hears a gesture. */
export function createSound() {
  let context = null;
  let master = null;

  /** Start the audio context from a player gesture; safe to call twice. */
  function unlock() {
    if (context) {
      if (context.state === 'suspended') context.resume();
      return;
    }
    try {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return;
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = 0.12;
      master.connect(context.destination);
    } catch {
      context = null;
    }
  }

  /** Play one note: a soft triangle wave that fades before it ends. */
  function note(frequency, seconds, when) {
    if (!context || !master) return;
    const voice = context.createOscillator();
    const envelope = context.createGain();
    voice.type = 'triangle';
    voice.frequency.value = frequency;
    envelope.gain.setValueAtTime(0.0001, when);
    envelope.gain.exponentialRampToValueAtTime(1, when + 0.01);
    envelope.gain.exponentialRampToValueAtTime(0.0001, when + seconds);
    voice.connect(envelope);
    envelope.connect(master);
    voice.start(when);
    voice.stop(when + seconds + 0.02);
  }

  /** Play a named tune, one note after the last. */
  function play(name) {
    if (!context || context.state !== 'running') return;
    const tune = TUNES[name];
    if (!tune) return;
    let when = context.currentTime;
    for (const [frequency, seconds] of tune) {
      note(frequency, seconds, when);
      when += seconds * 0.9;
    }
  }

  return { unlock, play };
}
