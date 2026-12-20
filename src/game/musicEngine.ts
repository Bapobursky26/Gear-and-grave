/**
 * Procedural Web Audio Soundtrack Engine for Gear & Grave.
 * - Passive, atmospheric hub & biome soundtracks that subtly evolve across 8/16-bar cycles
 *   so loops feel organic and never restart abruptly between rooms.
 * - Unique bespoke themes for all 5 Endgame Pinnacle Bosses + standard boss battles.
 * - Smooth equal-power crossfade (~2s) between tracks; switching rooms in the same biome is a no-op.
 */

export type MusicTrackId =
  | 'silence'
  | 'title'
  | 'hub'
  | 'whisperwood'
  | 'moss_crypt'
  | 'sunken_aqueduct'
  | 'thornmire'
  | 'obsidian_vault'
  | 'elder_sanctum'
  | 'ashen_citadel'
  | 'boss_standard'
  | 'pinnacle_vaelor'
  | 'pinnacle_nyxara'
  | 'pinnacle_malakor'
  | 'pinnacle_aurelius'
  | 'pinnacle_vexarion'
  | 'cistern_approach'
  | 'cistern_explore'
  | 'cistern_gallery'
  | 'cistern_span'
  | 'cistern_heart_approach'
  | 'cistern_vista'
  | 'cistern_seal'
  | 'cistern_warden'
  | 'cistern_warden_p2'
  | 'cistern_twins'
  | 'cistern_heart_p1'
  | 'cistern_heart_p2'
  | 'cistern_heart_p3'
  | 'cistern_wipe'
  | 'cistern_aftermath';

type VoiceKind =
  | 'harp'
  | 'flute'
  | 'celesta'
  | 'bell'
  | 'brass'
  | 'organ'
  | 'pluck'
  | 'strings'
  | 'void';

type PercStyle =
  | 'none'
  | 'soft_pulse'
  | 'anvil'
  | 'crystal_tick'
  | 'clockwork'
  | 'void_throb'
  | 'battle_drums'
  | 'brine_drip'
  | 'cistern_drums';

interface TrackSpec {
  id: MusicTrackId;
  label: string;
  bpm: number;
  stepsPerBar: number; // 8 for 4/4 eighth-notes, 10 for 5/4 eighth-notes
  /** Root MIDI note per bar (8-bar progression loops seamlessly into bar 0) */
  chords: number[][];
  /** Melodic step offsets relative to MIDI 0 (null = rest); length = 16 or 32 steps */
  melodyA: (number | null)[];
  /** Subtle B-phrase variation on second pass so the loop feels natural and never stale */
  melodyB: (number | null)[];
  /** Optional counter-arpeggio notes per step */
  arp?: (number | null)[];
  padWave: OscillatorType;
  padCutoff: number;
  padGain: number;
  leadVoice: VoiceKind;
  leadGain: number;
  bassWave: OscillatorType;
  bassGain: number;
  bassPattern: number[]; // 0 = rest, 1 = root, 2 = fifth, 3 = octave
  perc: PercStyle;
  percGain: number;
  echoMix: number;
  echoTime: number; // in beats
  intensity: number; // overall relative trim (0.35 - 1.0)
}

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

const TRACKS: Record<Exclude<MusicTrackId, 'silence'>, TrackSpec> = {
  title: {
    id: 'title',
    label: 'Dry Harbor Overlook',
    bpm: 66,
    stepsPerBar: 8,
    // Dm9 -> Bbmaj7 -> Gm9 -> A7sus4 -> Dm9 -> Fmaj7 -> Csus2 -> Asus4
    chords: [
      [50, 57, 60, 64],
      [46, 53, 57, 62],
      [43, 50, 53, 58],
      [45, 52, 57, 62],
      [50, 57, 60, 65],
      [41, 48, 53, 57],
      [48, 55, 60, 62],
      [45, 52, 57, 61]
    ],
    melodyA: [
      69, null, 72, null, 74, null, null, 72,
      69, null, null, 65, 67, null, null, null,
      65, null, 69, null, 72, null, 70, null,
      69, null, null, 64, 69, null, null, null
    ],
    melodyB: [
      74, null, 72, null, 69, null, 67, null,
      65, null, 69, null, 72, null, null, null,
      70, null, 69, null, 67, null, 65, null,
      64, null, 69, null, 67, null, 65, null
    ],
    padWave: 'triangle',
    padCutoff: 580,
    padGain: 0.13,
    leadVoice: 'harp',
    leadGain: 0.14,
    bassWave: 'sine',
    bassGain: 0.15,
    bassPattern: [1, 0, 0, 0, 2, 0, 0, 0],
    perc: 'none',
    percGain: 0,
    echoMix: 0.36,
    echoTime: 0.75,
    intensity: 0.72
  },

  hub: {
    id: 'hub',
    label: 'Dry Harbor — Hearth & Rain',
    bpm: 74,
    stepsPerBar: 8,
    // Warm D Dorian / G9 passive acoustic town feel
    chords: [
      [50, 57, 62, 65], // Dm
      [48, 55, 60, 64], // Cmaj
      [46, 53, 58, 62], // Bbmaj
      [45, 52, 57, 60], // Am
      [50, 57, 62, 67], // Dsus4/m
      [43, 50, 55, 59], // G (Dorian lift!)
      [48, 55, 60, 62], // Csus2
      [45, 52, 57, 64]  // Am(add9)
    ],
    melodyA: [
      null, 69, null, 74, 72, null, 69, null,
      null, 67, null, 72, 69, null, null, null,
      null, 65, null, 70, 69, null, 65, null,
      64, null, 67, null, 69, null, null, null
    ],
    melodyB: [
      null, 74, null, 76, 74, null, 72, null,
      69, null, 71, null, 74, null, null, null,
      72, null, 69, null, 67, null, 65, null,
      64, null, 69, null, 67, null, null, null
    ],
    arp: [
      62, 65, 69, 65, 62, 65, 69, 65,
      60, 64, 67, 64, 60, 64, 67, 64,
      58, 62, 65, 62, 58, 62, 65, 62,
      57, 60, 64, 60, 57, 60, 64, 60
    ],
    padWave: 'sine',
    padCutoff: 640,
    padGain: 0.11,
    leadVoice: 'harp',
    leadGain: 0.13,
    bassWave: 'sine',
    bassGain: 0.13,
    bassPattern: [1, 0, 0, 0, 0, 0, 2, 0],
    perc: 'none',
    percGain: 0,
    echoMix: 0.34,
    echoTime: 0.75,
    intensity: 0.68
  },

  // Biome 1: The Cured Orchard (Salt Rain) — windswept woodwind & petrified orchard drone
  whisperwood: {
    id: 'whisperwood',
    label: 'The Cured Orchard',
    bpm: 82,
    stepsPerBar: 8,
    // E Aeolian: Em -> Cmaj7 -> Am9 -> Bm7 -> Em -> G -> Dsus2 -> Bm
    chords: [
      [40, 47, 52, 55],
      [48, 52, 55, 59],
      [45, 52, 55, 59],
      [47, 54, 57, 62],
      [40, 47, 52, 59],
      [43, 50, 55, 59],
      [50, 57, 62, 64],
      [47, 54, 59, 62]
    ],
    melodyA: [
      71, null, 74, 71, 67, null, null, 69,
      71, null, null, 67, 64, null, null, null,
      69, null, 71, 74, 76, null, 74, null,
      71, null, 69, null, 67, null, null, null
    ],
    melodyB: [
      76, null, 74, 71, 74, null, 71, null,
      69, null, 67, null, 64, null, 67, null,
      69, null, 72, null, 71, null, 67, null,
      66, null, 69, null, 71, null, null, null
    ],
    arp: [
      52, null, 59, null, 55, null, 59, null,
      48, null, 55, null, 52, null, 59, null
    ],
    padWave: 'triangle',
    padCutoff: 620,
    padGain: 0.12,
    leadVoice: 'flute',
    leadGain: 0.14,
    bassWave: 'triangle',
    bassGain: 0.14,
    bassPattern: [1, 0, 0, 0, 2, 0, 0, 0],
    perc: 'soft_pulse',
    percGain: 0.06,
    echoMix: 0.38,
    echoTime: 0.75,
    intensity: 0.72
  },

  // Biome 2: The Shatterfields (Glass Rain) — crystalline celesta & prism shimmer
  moss_crypt: {
    id: 'moss_crypt',
    label: 'The Shatterfields',
    bpm: 88,
    stepsPerBar: 8,
    // F#m -> Dmaj7 -> Bm9 -> C#m7 -> F#m -> A -> E -> C#sus4
    chords: [
      [42, 49, 54, 57],
      [50, 54, 57, 61],
      [47, 54, 57, 61],
      [49, 56, 59, 64],
      [42, 49, 54, 61],
      [45, 52, 57, 61],
      [40, 47, 52, 56],
      [49, 54, 56, 61]
    ],
    melodyA: [
      78, null, 76, null, 73, null, 76, null,
      74, null, 73, null, 69, null, null, null,
      71, null, 73, 76, 78, null, 81, null,
      80, null, 76, null, 73, null, null, null
    ],
    melodyB: [
      81, null, 78, null, 76, null, 73, null,
      74, null, 78, null, 76, null, null, null,
      73, null, 71, null, 69, null, 71, null,
      73, null, 76, null, 73, null, null, null
    ],
    arp: [
      66, 69, 73, 69, 66, 73, 69, 73,
      62, 66, 69, 66, 62, 69, 66, 69
    ],
    padWave: 'sine',
    padCutoff: 950,
    padGain: 0.11,
    leadVoice: 'celesta',
    leadGain: 0.14,
    bassWave: 'sine',
    bassGain: 0.13,
    bassPattern: [1, 0, 0, 2, 0, 0, 1, 0],
    perc: 'crystal_tick',
    percGain: 0.06,
    echoMix: 0.46,
    echoTime: 0.75,
    intensity: 0.74
  },

  // Biome 3: The Black Archive (Ink Rain) — submerged library bells & moody strings
  sunken_aqueduct: {
    id: 'sunken_aqueduct',
    label: 'The Black Archive',
    bpm: 78,
    stepsPerBar: 8,
    // Cm -> Abmaj7 -> Fm9 -> G7sus4 -> Cm -> Eb -> Bb -> G
    chords: [
      [48, 55, 60, 63],
      [44, 51, 56, 60],
      [41, 48, 53, 56],
      [43, 50, 55, 60],
      [48, 55, 60, 67],
      [51, 55, 58, 63],
      [46, 53, 58, 62],
      [43, 50, 55, 59]
    ],
    melodyA: [
      72, null, null, 75, 74, null, 72, null,
      68, null, null, 72, 70, null, null, null,
      65, null, 68, null, 72, null, 74, null,
      75, null, 74, null, 71, null, null, null
    ],
    melodyB: [
      75, null, 74, null, 72, null, 67, null,
      68, null, 70, null, 72, null, null, null,
      74, null, 75, null, 77, null, 75, null,
      74, null, 71, null, 72, null, null, null
    ],
    arp: [
      60, null, 63, 67, 63, null, 60, null,
      56, null, 60, 63, 60, null, 56, null
    ],
    padWave: 'triangle',
    padCutoff: 520,
    padGain: 0.14,
    leadVoice: 'bell',
    leadGain: 0.12,
    bassWave: 'triangle',
    bassGain: 0.15,
    bassPattern: [1, 0, 0, 0, 2, 0, 1, 0],
    perc: 'soft_pulse',
    percGain: 0.05,
    echoMix: 0.48,
    echoTime: 1.0,
    intensity: 0.74
  },

  // Biome 4: The Tallow Deep (Wax Rain) — warm amber candle-harp & glowing low brass
  thornmire: {
    id: 'thornmire',
    label: 'The Tallow Deep',
    bpm: 76,
    stepsPerBar: 8,
    // Am -> Fmaj7 -> Dm9 -> E7sus4 -> Am -> G6 -> F -> E
    chords: [
      [45, 52, 57, 60],
      [41, 48, 53, 57],
      [50, 53, 57, 62],
      [40, 47, 52, 57],
      [45, 52, 57, 64],
      [43, 50, 55, 59],
      [41, 48, 53, 60],
      [40, 47, 52, 56]
    ],
    melodyA: [
      69, null, 72, null, 71, null, 69, null,
      65, null, 69, null, 64, null, null, null,
      62, null, 65, 69, 72, null, 71, null,
      69, null, 68, null, 64, null, null, null
    ],
    melodyB: [
      72, null, 74, null, 76, null, 72, null,
      71, null, 69, null, 67, null, null, null,
      65, null, 69, null, 71, null, 69, null,
      68, null, 71, null, 69, null, null, null
    ],
    padWave: 'sawtooth',
    padCutoff: 420,
    padGain: 0.11,
    leadVoice: 'harp',
    leadGain: 0.14,
    bassWave: 'triangle',
    bassGain: 0.16,
    bassPattern: [1, 0, 0, 0, 0, 2, 0, 0],
    perc: 'soft_pulse',
    percGain: 0.06,
    echoMix: 0.36,
    echoTime: 0.75,
    intensity: 0.76
  },

  // Biome 5: The Iron Orchard (Rust Rain) — steady clockwork anvil pulse & corroded fifths
  obsidian_vault: {
    id: 'obsidian_vault',
    label: 'The Iron Orchard',
    bpm: 96,
    stepsPerBar: 8,
    // D Phrygian: Dm -> Eb -> Dm -> Cm -> Bb -> A -> Gm -> A
    chords: [
      [38, 45, 50, 53],
      [39, 46, 51, 55],
      [38, 45, 50, 57],
      [48, 55, 60, 63],
      [46, 53, 58, 62],
      [45, 52, 57, 60],
      [43, 50, 55, 58],
      [45, 52, 57, 61]
    ],
    melodyA: [
      62, null, 63, null, 62, null, 57, null,
      63, null, 65, null, 62, null, null, null,
      67, null, 65, null, 63, null, 62, null,
      61, null, 62, null, 65, null, 64, null
    ],
    melodyB: [
      69, null, 70, null, 69, null, 65, null,
      67, null, 65, null, 63, null, 62, null,
      65, null, 63, null, 62, null, 60, null,
      61, null, 64, null, 69, null, null, null
    ],
    padWave: 'sawtooth',
    padCutoff: 480,
    padGain: 0.1,
    leadVoice: 'pluck',
    leadGain: 0.14,
    bassWave: 'sawtooth',
    bassGain: 0.15,
    bassPattern: [1, 0, 1, 0, 2, 0, 1, 0],
    perc: 'anvil',
    percGain: 0.1,
    echoMix: 0.28,
    echoTime: 0.5,
    intensity: 0.78
  },

  // Biome 6: The Quiet (Hush Rain) — ultra-sparse hushed harmonic breath
  elder_sanctum: {
    id: 'elder_sanctum',
    label: 'The Quiet',
    bpm: 60,
    stepsPerBar: 8,
    // Open fifths in Bm — ethereal and barely-there
    chords: [
      [47, 54, 59],
      [43, 50, 59],
      [45, 52, 57],
      [42, 49, 54],
      [47, 54, 61],
      [40, 47, 54],
      [43, 50, 54],
      [42, 49, 54]
    ],
    melodyA: [
      null, null, 78, null, null, null, null, null,
      null, null, null, null, 74, null, null, null,
      null, null, 73, null, null, null, null, null,
      null, null, null, null, 71, null, null, null
    ],
    melodyB: [
      null, null, null, 81, null, null, null, null,
      null, null, 78, null, null, null, null, null,
      null, null, null, null, 76, null, null, null,
      null, 73, null, null, null, null, null, null
    ],
    padWave: 'sine',
    padCutoff: 440,
    padGain: 0.08,
    leadVoice: 'celesta',
    leadGain: 0.09,
    bassWave: 'sine',
    bassGain: 0.08,
    bassPattern: [1, 0, 0, 0, 0, 0, 0, 0],
    perc: 'none',
    percGain: 0,
    echoMix: 0.55,
    echoTime: 1.0,
    intensity: 0.52
  },

  // Biome 7: The Floor (Clear Rain) — soaring solemn cathedral chords & rushing shimmer
  ashen_citadel: {
    id: 'ashen_citadel',
    label: 'The Floor — Cathedral of Rain',
    bpm: 92,
    stepsPerBar: 8,
    // Em -> C -> G -> D -> Am -> Em -> C -> B7sus4
    chords: [
      [40, 47, 52, 59],
      [48, 55, 60, 64],
      [43, 50, 55, 59],
      [50, 57, 62, 66],
      [45, 52, 57, 60],
      [40, 47, 52, 55],
      [48, 55, 60, 67],
      [47, 54, 59, 63]
    ],
    melodyA: [
      76, null, 74, null, 71, null, 74, null,
      72, null, 76, null, 79, null, null, null,
      79, null, 78, null, 74, null, 71, null,
      74, null, 76, null, 78, null, null, null
    ],
    melodyB: [
      76, null, 79, null, 83, null, 79, null,
      78, null, 76, null, 74, null, 71, null,
      72, null, 74, null, 76, null, 79, null,
      78, null, 75, null, 76, null, null, null
    ],
    arp: [
      64, 67, 71, 76, 71, 67, 64, 67,
      60, 64, 67, 72, 67, 64, 60, 64
    ],
    padWave: 'triangle',
    padCutoff: 760,
    padGain: 0.14,
    leadVoice: 'strings',
    leadGain: 0.14,
    bassWave: 'triangle',
    bassGain: 0.16,
    bassPattern: [1, 0, 0, 1, 2, 0, 1, 0],
    perc: 'soft_pulse',
    percGain: 0.08,
    echoMix: 0.42,
    echoTime: 0.75,
    intensity: 0.82
  },

  // Standard Boss Theme (Campaign / Map / Trial Boss)
  boss_standard: {
    id: 'boss_standard',
    label: 'Warden Encounter',
    bpm: 124,
    stepsPerBar: 8,
    // Dm -> Bb -> Gm -> A -> Dm -> C -> Bb -> A7
    chords: [
      [38, 45, 50, 53],
      [46, 53, 58, 62],
      [43, 50, 55, 58],
      [45, 52, 57, 61],
      [38, 45, 50, 57],
      [48, 55, 60, 64],
      [46, 53, 58, 65],
      [45, 52, 57, 61]
    ],
    melodyA: [
      74, null, 74, 77, 76, null, 74, 72,
      70, null, 69, null, 70, 72, 74, null,
      77, null, 76, 74, 72, null, 70, 69,
      69, null, 73, null, 76, null, 73, null
    ],
    melodyB: [
      74, 77, 81, null, 79, 77, 76, 74,
      72, null, 74, 76, 77, null, 74, null,
      70, 74, 77, null, 76, 74, 72, 70,
      69, 73, 76, 81, 79, null, 76, null
    ],
    padWave: 'sawtooth',
    padCutoff: 640,
    padGain: 0.1,
    leadVoice: 'brass',
    leadGain: 0.14,
    bassWave: 'sawtooth',
    bassGain: 0.16,
    bassPattern: [1, 1, 0, 1, 2, 0, 1, 3],
    perc: 'battle_drums',
    percGain: 0.13,
    echoMix: 0.24,
    echoTime: 0.5,
    intensity: 0.86
  },

  // Pinnacle 1: Vaelor, Warden of Wax & Rust — Fiery E Phrygian Dominant Furnace Brass & Anvil
  pinnacle_vaelor: {
    id: 'pinnacle_vaelor',
    label: 'Vaelor, Warden of Wax & Rust',
    bpm: 132,
    stepsPerBar: 8,
    // E Phrygian Dominant: E -> F -> Dm -> E -> Am -> F -> G -> E
    chords: [
      [40, 47, 52, 56],
      [41, 48, 53, 57],
      [38, 45, 50, 53],
      [40, 47, 52, 56],
      [45, 52, 57, 60],
      [41, 48, 53, 57],
      [43, 50, 55, 59],
      [40, 47, 52, 56]
    ],
    melodyA: [
      76, null, 77, 76, 74, 72, 71, null,
      77, null, 76, 74, 72, null, 68, null,
      72, 74, 76, null, 77, 79, 77, 76,
      74, null, 72, 71, 68, null, 71, null
    ],
    melodyB: [
      80, null, 77, 76, 77, null, 80, 83,
      81, null, 77, 76, 74, null, 72, null,
      76, 77, 80, null, 81, 80, 77, 76,
      74, 76, 77, 76, 71, null, 76, null
    ],
    arp: [
      52, 56, 59, 64, 53, 57, 60, 65,
      50, 53, 57, 62, 52, 56, 59, 64
    ],
    padWave: 'sawtooth',
    padCutoff: 740,
    padGain: 0.11,
    leadVoice: 'brass',
    leadGain: 0.16,
    bassWave: 'sawtooth',
    bassGain: 0.18,
    bassPattern: [1, 0, 1, 1, 2, 0, 1, 3],
    perc: 'anvil',
    percGain: 0.16,
    echoMix: 0.24,
    echoTime: 0.5,
    intensity: 0.92
  },

  // Pinnacle 2: Nyxara, Warden of Glass & Ink — Fast C# Minor Crystalline Prism Arpeggios
  pinnacle_nyxara: {
    id: 'pinnacle_nyxara',
    label: 'Nyxara, Warden of Glass & Ink',
    bpm: 138,
    stepsPerBar: 8,
    // C#m -> A -> F#m -> G# -> C#m -> B -> A -> G#7
    chords: [
      [49, 56, 61, 64],
      [45, 52, 57, 61],
      [42, 49, 54, 57],
      [44, 51, 56, 60],
      [49, 56, 61, 68],
      [47, 54, 59, 63],
      [45, 52, 57, 64],
      [44, 51, 56, 60]
    ],
    melodyA: [
      85, 83, 80, 83, 85, null, 88, null,
      85, 81, 76, 81, 83, null, 80, null,
      78, 80, 81, 85, 83, 81, 80, 78,
      76, 78, 80, 83, 80, null, 75, null
    ],
    melodyB: [
      88, 85, 83, 80, 83, 85, 88, 92,
      88, 85, 81, 78, 81, null, 80, null,
      81, 80, 78, 76, 78, 80, 81, 85,
      83, 80, 78, 75, 80, null, 83, null
    ],
    arp: [
      61, 64, 68, 73, 68, 64, 61, 68,
      57, 61, 64, 69, 64, 61, 57, 64,
      54, 57, 61, 66, 61, 57, 54, 61,
      56, 60, 63, 68, 63, 60, 56, 63
    ],
    padWave: 'triangle',
    padCutoff: 1100,
    padGain: 0.1,
    leadVoice: 'celesta',
    leadGain: 0.15,
    bassWave: 'triangle',
    bassGain: 0.16,
    bassPattern: [1, 3, 1, 0, 2, 3, 1, 0],
    perc: 'crystal_tick',
    percGain: 0.14,
    echoMix: 0.36,
    echoTime: 0.375,
    intensity: 0.9
  },

  // Pinnacle 3: Malakor, Echo of the Hush — Unsettling 5/4 Asymmetric Void & Chaos Choir
  pinnacle_malakor: {
    id: 'pinnacle_malakor',
    label: 'Malakor, Echo of the Hush',
    bpm: 112,
    stepsPerBar: 10, // 5/4 time signature (3+3+2+2 asymmetric pulse)
    // Fm -> Gb -> Ebm -> Ddim -> Fm -> Db -> Cm -> C7b9
    chords: [
      [41, 48, 53, 56],
      [42, 49, 54, 58],
      [39, 46, 51, 54],
      [38, 44, 50, 56],
      [41, 48, 53, 60],
      [49, 53, 56, 61],
      [48, 55, 60, 63],
      [48, 52, 55, 61]
    ],
    melodyA: [
      77, null, null, 78, null, null, 75, null, 72, null,
      78, null, null, 77, null, 75, 73, null, 72, null,
      75, null, null, 74, null, null, 72, null, 68, null,
      72, null, 73, null, 76, null, 73, null, 72, null
    ],
    melodyB: [
      80, null, 78, 77, null, null, 75, null, 73, null,
      77, null, 75, 73, null, 72, 70, null, 68, null,
      73, null, null, 75, null, 77, 78, null, 75, null,
      76, null, 79, null, 78, null, 76, null, 72, null
    ],
    padWave: 'sawtooth',
    padCutoff: 460,
    padGain: 0.13,
    leadVoice: 'void',
    leadGain: 0.14,
    bassWave: 'sine',
    bassGain: 0.2,
    bassPattern: [1, 0, 0, 1, 0, 0, 2, 0, 1, 0],
    perc: 'void_throb',
    percGain: 0.15,
    echoMix: 0.44,
    echoTime: 0.6,
    intensity: 0.9
  },

  // Pinnacle 4: Aurelius, Prime Echo of the Keeper — Clockwork Percussion & Regal Golden Bells
  pinnacle_aurelius: {
    id: 'pinnacle_aurelius',
    label: 'Aurelius, Prime Echo of the Keeper',
    bpm: 126,
    stepsPerBar: 8,
    // Gm -> Eb -> F -> Dm -> Gm -> Cm -> D -> D7 (grand golden heroic motif)
    chords: [
      [43, 50, 55, 58],
      [51, 55, 58, 63],
      [41, 48, 53, 57],
      [50, 53, 57, 62],
      [43, 50, 55, 62],
      [48, 55, 60, 63],
      [50, 54, 57, 62],
      [50, 57, 60, 66]
    ],
    melodyA: [
      79, null, 74, 79, 82, null, 81, 79,
      75, null, 79, null, 77, null, 74, null,
      77, null, 74, 77, 81, null, 79, 77,
      74, null, 78, null, 81, null, 78, null
    ],
    melodyB: [
      86, null, 82, 79, 81, null, 82, 86,
      84, null, 82, 79, 77, null, 75, null,
      79, null, 81, 82, 84, null, 82, 79,
      81, null, 86, null, 84, 81, 78, null
    ],
    arp: [
      67, 70, 74, 79, 74, 70, 67, 74,
      63, 67, 70, 75, 70, 67, 63, 70
    ],
    padWave: 'triangle',
    padCutoff: 880,
    padGain: 0.13,
    leadVoice: 'bell',
    leadGain: 0.16,
    bassWave: 'triangle',
    bassGain: 0.16,
    bassPattern: [1, 0, 2, 0, 1, 0, 3, 2],
    perc: 'clockwork',
    percGain: 0.14,
    echoMix: 0.34,
    echoTime: 0.5,
    intensity: 0.92
  },

  // Pinnacle 5: Vexarion, Shepherd of the Hollow — Gothic Necromantic Organ & Spectral Strings
  pinnacle_vexarion: {
    id: 'pinnacle_vexarion',
    label: 'Vexarion, Shepherd of the Hollow',
    bpm: 118,
    stepsPerBar: 8,
    // Bm -> G -> Em -> F#7 -> Bm -> A -> G -> F#
    chords: [
      [47, 54, 59, 62],
      [43, 50, 55, 59],
      [40, 47, 52, 55],
      [42, 49, 54, 58],
      [47, 54, 59, 66],
      [45, 52, 57, 61],
      [43, 50, 55, 62],
      [42, 49, 54, 58]
    ],
    melodyA: [
      71, null, 74, 78, 79, null, 78, 74,
      71, null, 67, null, 71, 74, 71, null,
      76, null, 74, 71, 73, null, 70, 66,
      70, null, 73, null, 78, null, 73, null
    ],
    melodyB: [
      83, null, 79, 78, 74, null, 78, 79,
      83, null, 81, 79, 78, null, 74, null,
      76, 79, 83, null, 81, 78, 74, 73,
      70, 73, 78, 82, 83, null, 78, null
    ],
    arp: [
      59, 62, 66, 71, 66, 62, 59, 62,
      55, 59, 62, 67, 62, 59, 55, 59
    ],
    padWave: 'sawtooth',
    padCutoff: 600,
    padGain: 0.13,
    leadVoice: 'organ',
    leadGain: 0.15,
    bassWave: 'sawtooth',
    bassGain: 0.17,
    bassPattern: [1, 0, 1, 2, 1, 0, 3, 2],
    perc: 'battle_drums',
    percGain: 0.13,
    echoMix: 0.4,
    echoTime: 0.75,
    intensity: 0.92
  },

  // ============================================================================
  // THE CISTERN RELIQUARY — UNIFIED RAID SCORE FAMILY
  // Signature 4-Note Cistern Brine Motif (Bell Interval):
  //   D -> A -> Bb -> F  ([62, 69, 70, 65] / [74, 81, 82, 77])
  //   Rising 5th, aching minor 2nd swell, falling 4th — woven through every stage,
  //   vista swell, boss fight, key-shifted Heart phase, and D-Major Vault resolution.
  // ============================================================================

  // 1. Enter Reliquary / Stage I First Steps — low sub-drone, water drips, distant metal, ghost of the motif
  cistern_approach: {
    id: 'cistern_approach',
    label: 'The Cistern — First Descent',
    bpm: 56,
    stepsPerBar: 8,
    // Deep open fifths in D: D5 -> Bb(open) -> D5 -> A(sus4)
    chords: [
      [38, 45, 50],
      [38, 45, 50],
      [34, 41, 46],
      [38, 45, 50],
      [38, 45, 50],
      [41, 48, 53],
      [34, 41, 45],
      [33, 40, 45]
    ],
    // Ultra-sparse ghost of the 4-note motif (D - A - Bb - F) emerging slowly from the dark
    melodyA: [
      62, null, null, null, null, null, null, null,
      null, null, null, null, 69, null, null, null,
      70, null, null, null, null, null, null, null,
      null, null, 65, null, null, null, null, null
    ],
    melodyB: [
      null, null, null, null, 62, null, null, null,
      null, null, 69, null, null, null, null, null,
      null, null, null, 70, null, null, 69, null,
      null, null, null, null, 65, null, null, null
    ],
    padWave: 'sine',
    padCutoff: 340,
    padGain: 0.14,
    leadVoice: 'bell',
    leadGain: 0.085,
    bassWave: 'sine',
    bassGain: 0.18,
    bassPattern: [1, 0, 0, 0, 0, 0, 0, 0],
    perc: 'brine_drip',
    percGain: 0.055,
    echoMix: 0.62,
    echoTime: 1.0,
    intensity: 0.62
  },

  // 2. Between Encounters (Approach Halls, Whispering Gallery, Causeway, Collapsing Span)
  cistern_explore: {
    id: 'cistern_explore',
    label: 'The Cistern — Echoes in Stone',
    bpm: 72,
    stepsPerBar: 8,
    // Dm(add9) -> Bbmaj7 -> Gm9 -> Asus4 -> Dm -> Fmaj7 -> Bbmaj7 -> A7sus4
    chords: [
      [38, 45, 50, 53],
      [46, 53, 57, 62],
      [43, 50, 53, 58],
      [45, 52, 57, 62],
      [38, 45, 50, 57],
      [41, 48, 53, 57],
      [46, 53, 57, 62],
      [45, 52, 57, 61]
    ],
    // Full 4-note Cistern motif (D -> A -> Bb -> F) enters clearly with cavernous scale
    melodyA: [
      74, null, null, 81, 82, null, null, 77,
      74, null, null, null, 72, null, 69, null,
      74, null, null, 81, 82, null, 81, null,
      77, null, 76, null, 74, null, null, null
    ],
    melodyB: [
      74, null, 81, null, 82, null, 84, null,
      81, null, null, 77, 74, null, null, null,
      70, null, 74, null, 77, null, 76, null,
      73, null, null, 74, null, null, null, null
    ],
    arp: [
      50, null, 57, null, 58, null, 53, null,
      46, null, 53, null, 57, null, 53, null
    ],
    padWave: 'triangle',
    padCutoff: 560,
    padGain: 0.14,
    leadVoice: 'bell',
    leadGain: 0.13,
    bassWave: 'triangle',
    bassGain: 0.16,
    bassPattern: [1, 0, 0, 0, 2, 0, 0, 0],
    perc: 'brine_drip',
    percGain: 0.06,
    echoMix: 0.54,
    echoTime: 0.75,
    intensity: 0.76
  },

  // 3. Scripted Vista Swell — monumental theme peak players hum afterward
  cistern_vista: {
    id: 'cistern_vista',
    label: 'The Cistern — Monumental Vista',
    bpm: 68,
    stepsPerBar: 8,
    // Grand cathedral harmony beneath the full-octave Cistern motif
    chords: [
      [38, 45, 50, 57, 62],
      [46, 53, 58, 62, 65],
      [41, 48, 53, 60, 65],
      [45, 52, 57, 61, 64],
      [38, 45, 50, 57, 65],
      [43, 50, 55, 58, 62],
      [46, 53, 57, 62, 69],
      [45, 52, 57, 64, 69]
    ],
    // Unmistakable soaring statement of D -> A -> Bb -> F -> E -> D
    melodyA: [
      74, null, 81, null, 82, null, 77, null,
      76, null, 74, null, 81, null, null, null,
      86, null, 81, null, 82, null, 77, null,
      76, null, 73, null, 74, null, null, null
    ],
    melodyB: [
      74, null, 81, null, 82, null, 86, null,
      84, null, 81, null, 77, null, null, null,
      74, null, 77, null, 82, null, 81, null,
      76, null, 74, null, null, null, null, null
    ],
    arp: [
      62, 69, 70, 65, 62, 69, 70, 65,
      58, 65, 69, 62, 57, 64, 69, 61
    ],
    padWave: 'sawtooth',
    padCutoff: 780,
    padGain: 0.16,
    leadVoice: 'strings',
    leadGain: 0.18,
    bassWave: 'triangle',
    bassGain: 0.18,
    bassPattern: [1, 0, 0, 0, 2, 0, 3, 0],
    perc: 'soft_pulse',
    percGain: 0.08,
    echoMix: 0.56,
    echoTime: 0.75,
    intensity: 0.92
  },

  // 4. Boss Seal / Stone Iris Closes — tight tension ostinato right before the drop
  cistern_seal: {
    id: 'cistern_seal',
    label: 'The Cistern — Seal Closing',
    bpm: 102,
    stepsPerBar: 8,
    chords: [
      [38, 45, 50],
      [38, 45, 50],
      [38, 46, 53],
      [33, 40, 45]
    ],
    melodyA: [
      62, null, 69, null, 70, null, 69, null,
      62, null, 69, null, 70, null, 65, null
    ],
    melodyB: [
      74, null, 69, null, 70, null, 65, null,
      62, null, 69, null, 70, null, 73, null
    ],
    arp: [50, 57, 58, 57, 50, 57, 58, 53],
    padWave: 'sawtooth',
    padCutoff: 440,
    padGain: 0.11,
    leadVoice: 'bell',
    leadGain: 0.12,
    bassWave: 'sawtooth',
    bassGain: 0.17,
    bassPattern: [1, 0, 1, 0, 1, 0, 2, 0],
    perc: 'anvil',
    percGain: 0.11,
    echoMix: 0.34,
    echoTime: 0.5,
    intensity: 0.82
  },

  // 5. Stage II Boss — Thalassar, The Gate Warden (Iron Brass & Floodgate Anvils on the Cistern Motif)
  cistern_warden: {
    id: 'cistern_warden',
    label: 'Thalassar, The Gate Warden',
    bpm: 118,
    stepsPerBar: 8,
    // Heavy D Phrygian/Minor iron chords
    chords: [
      [38, 45, 50, 53],
      [39, 46, 51, 55],
      [34, 41, 46, 50],
      [33, 40, 45, 49],
      [38, 45, 50, 57],
      [43, 50, 55, 58],
      [34, 41, 46, 53],
      [33, 40, 45, 52]
    ],
    // Cistern motif (D -> A -> Bb -> F) hammered on aggressive war brass
    melodyA: [
      62, null, 69, 69, 70, null, 65, null,
      63, null, 65, 62, 57, null, null, null,
      62, 65, 69, null, 70, null, 74, 70,
      69, null, 65, null, 64, null, 61, null
    ],
    melodyB: [
      74, null, 81, 81, 82, null, 77, null,
      75, null, 74, 70, 69, null, 65, null,
      67, 70, 74, null, 77, 76, 74, 70,
      69, null, 73, null, 76, null, 73, null
    ],
    arp: [
      50, 57, 58, 53, 50, 57, 58, 53,
      51, 55, 58, 51, 46, 53, 57, 50
    ],
    padWave: 'sawtooth',
    padCutoff: 620,
    padGain: 0.12,
    leadVoice: 'brass',
    leadGain: 0.17,
    bassWave: 'sawtooth',
    bassGain: 0.19,
    bassPattern: [1, 0, 1, 1, 2, 0, 1, 3],
    perc: 'anvil',
    percGain: 0.16,
    echoMix: 0.3,
    echoTime: 0.5,
    intensity: 0.92
  },

  // 5B. Stage II Boss Phase 2 — Thalassar Breached (Molten Furnace Brass & Driving Cistern Drums)
  cistern_warden_p2: {
    id: 'cistern_warden_p2',
    label: 'Thalassar — Floodgate Breached',
    bpm: 134,
    stepsPerBar: 8,
    // Cracked D Phrygian furnace power chords
    chords: [
      [38, 45, 50, 57],
      [39, 46, 51, 58],
      [34, 41, 46, 53],
      [33, 40, 45, 52],
      [38, 45, 50, 62],
      [43, 50, 55, 62],
      [39, 46, 51, 55],
      [33, 40, 45, 55]
    ],
    // Unleashed higher-register Cistern motif hammered over driving furnace percussion
    melodyA: [
      74, 74, 81, null, 82, 81, 77, null,
      75, null, 77, 74, 69, null, 70, 69,
      74, 77, 81, 81, 82, null, 86, 82,
      81, null, 77, 74, 73, null, 76, null
    ],
    melodyB: [
      86, null, 81, 82, 81, null, 77, 74,
      75, 74, 70, null, 69, null, 74, null,
      79, 82, 86, null, 89, 86, 82, 81,
      81, null, 85, null, 86, null, 81, null
    ],
    arp: [
      62, 69, 70, 65, 62, 69, 74, 70,
      63, 67, 70, 63, 58, 65, 69, 62
    ],
    padWave: 'sawtooth',
    padCutoff: 780,
    padGain: 0.14,
    leadVoice: 'brass',
    leadGain: 0.19,
    bassWave: 'sawtooth',
    bassGain: 0.21,
    bassPattern: [1, 1, 0, 1, 2, 1, 3, 1],
    perc: 'cistern_drums',
    percGain: 0.2,
    echoMix: 0.26,
    echoTime: 0.375,
    intensity: 0.98
  },

  // 6. Stage IV Boss — Vespera & Nyx, The Twin Refractions (Mirrored Glass Celesta & Counterpoint)
  cistern_twins: {
    id: 'cistern_twins',
    label: 'Vespera & Nyx, Twin Refractions',
    bpm: 130,
    stepsPerBar: 8,
    // Dm -> Bbmaj7 -> C#dim7 -> Dm -> Gm -> Eb -> Bb -> A7
    chords: [
      [38, 45, 50, 53],
      [46, 53, 57, 62],
      [49, 55, 58, 64],
      [38, 45, 50, 57],
      [43, 50, 55, 58],
      [39, 46, 51, 55],
      [46, 53, 58, 62],
      [45, 52, 57, 61]
    ],
    // Cistern motif in high fractured glass, answered by its inverted reflection
    melodyA: [
      74, 81, 82, 77, 74, null, 81, 82,
      81, 74, 73, 77, 74, null, 69, null,
      74, 81, 82, 86, 84, 82, 81, 77,
      76, 79, 81, 76, 73, null, 74, null
    ],
    melodyB: [
      86, 81, 82, 77, 81, 82, 86, 89,
      88, 86, 82, 81, 77, null, 74, null,
      79, 82, 86, 82, 81, 77, 74, 70,
      69, 73, 76, 81, 82, null, 81, null
    ],
    arp: [
      62, 69, 70, 65, 69, 62, 65, 70,
      58, 65, 69, 62, 65, 58, 62, 69
    ],
    padWave: 'triangle',
    padCutoff: 1080,
    padGain: 0.11,
    leadVoice: 'celesta',
    leadGain: 0.16,
    bassWave: 'triangle',
    bassGain: 0.17,
    bassPattern: [1, 3, 1, 0, 2, 3, 1, 2],
    perc: 'crystal_tick',
    percGain: 0.15,
    echoMix: 0.4,
    echoTime: 0.375,
    intensity: 0.92
  },

  // 7. Stage VI Final Boss — Heart of the Cistern Phase 1 (Chained Cathedral Cage, D Minor)
  cistern_heart_p1: {
    id: 'cistern_heart_p1',
    label: 'The Heart of the Cistern — I. The Cage',
    bpm: 120,
    stepsPerBar: 8,
    chords: [
      [38, 45, 50, 53],
      [46, 53, 58, 62],
      [41, 48, 53, 57],
      [45, 52, 57, 61],
      [38, 45, 50, 57],
      [43, 50, 55, 58],
      [46, 53, 57, 62],
      [45, 52, 57, 61]
    ],
    // Grand solemn organ + bell Cistern motif
    melodyA: [
      74, null, 81, null, 82, null, 77, 74,
      70, null, 74, 77, 76, null, 73, null,
      74, 77, 81, null, 82, null, 86, 81,
      77, null, 76, 74, 73, null, 69, null
    ],
    melodyB: [
      86, null, 81, 82, 84, null, 81, 77,
      74, null, 77, 81, 82, null, 77, null,
      74, 76, 77, 81, 82, 81, 77, 74,
      73, null, 76, 81, 79, null, 76, null
    ],
    arp: [
      50, 57, 58, 53, 50, 57, 62, 57,
      46, 53, 58, 53, 45, 52, 57, 61
    ],
    padWave: 'sawtooth',
    padCutoff: 680,
    padGain: 0.13,
    leadVoice: 'organ',
    leadGain: 0.16,
    bassWave: 'sawtooth',
    bassGain: 0.18,
    bassPattern: [1, 0, 1, 2, 1, 0, 3, 2],
    perc: 'cistern_drums',
    percGain: 0.15,
    echoMix: 0.38,
    echoTime: 0.5,
    intensity: 0.94
  },

  // 8. Stage VI Final Boss — Heart of the Cistern Phase 2 (Ruptured Abyssal Flood — KEY SHIFT UP TO F MINOR!)
  cistern_heart_p2: {
    id: 'cistern_heart_p2',
    label: 'The Heart of the Cistern — II. The Rupture',
    bpm: 128,
    stepsPerBar: 8,
    // Key change +3 semitones to F minor: Fm -> Db -> Bbm -> C7 -> Fm -> Eb -> Db -> C7
    chords: [
      [41, 48, 53, 56],
      [49, 53, 56, 61],
      [46, 53, 58, 61],
      [48, 55, 60, 64],
      [41, 48, 53, 60],
      [51, 55, 58, 63],
      [49, 53, 56, 61],
      [48, 52, 55, 60]
    ],
    // Cistern motif transposed into F minor: F -> C -> Db -> Ab ([77, 84, 85, 80])!
    melodyA: [
      77, null, 84, 84, 85, null, 80, 77,
      73, null, 77, 80, 79, null, 76, null,
      77, 80, 84, null, 85, 87, 85, 80,
      79, null, 77, 76, 72, null, 76, null
    ],
    melodyB: [
      89, null, 84, 85, 87, null, 84, 80,
      77, null, 80, 84, 85, null, 80, null,
      77, 79, 80, 84, 85, 84, 80, 77,
      76, 79, 84, null, 82, null, 79, null
    ],
    arp: [
      53, 60, 61, 56, 53, 60, 65, 60,
      49, 56, 61, 56, 48, 55, 60, 64
    ],
    padWave: 'sawtooth',
    padCutoff: 760,
    padGain: 0.13,
    leadVoice: 'void',
    leadGain: 0.17,
    bassWave: 'sawtooth',
    bassGain: 0.2,
    bassPattern: [1, 1, 0, 1, 2, 1, 3, 2],
    perc: 'cistern_drums',
    percGain: 0.17,
    echoMix: 0.4,
    echoTime: 0.5,
    intensity: 0.96
  },

  // 9. Stage VI Final Boss — Heart of the Cistern Phase 3 (Blazing Singularity — KEY SHIFT UP TO G MINOR!)
  cistern_heart_p3: {
    id: 'cistern_heart_p3',
    label: 'The Heart of the Cistern — III. Singularity',
    bpm: 138,
    stepsPerBar: 8,
    // Key change +2 semitones to G minor: Gm -> Eb -> Cm -> D7 -> Gm -> F -> Eb -> D7
    chords: [
      [43, 50, 55, 58],
      [51, 55, 58, 63],
      [48, 55, 60, 63],
      [50, 57, 62, 66],
      [43, 50, 55, 62],
      [41, 48, 53, 57],
      [51, 55, 58, 63],
      [50, 54, 57, 62]
    ],
    // Climax Cistern motif in G minor: G -> D -> Eb -> Bb ([79, 86, 87, 82])!
    melodyA: [
      79, 86, 87, null, 82, 79, 86, 87,
      86, 82, 79, 75, 79, 82, 86, null,
      79, 82, 86, 87, 91, null, 87, 86,
      82, 81, 78, 81, 86, null, 81, null
    ],
    melodyB: [
      91, 87, 86, 82, 86, 87, 91, 94,
      93, 91, 87, 86, 82, null, 79, null,
      82, 84, 86, 87, 89, 87, 86, 82,
      81, 86, 90, 91, 86, null, 81, null
    ],
    arp: [
      55, 62, 63, 58, 55, 62, 67, 62,
      51, 58, 63, 58, 50, 57, 62, 66
    ],
    padWave: 'sawtooth',
    padCutoff: 960,
    padGain: 0.14,
    leadVoice: 'brass',
    leadGain: 0.18,
    bassWave: 'sawtooth',
    bassGain: 0.2,
    bassPattern: [1, 1, 2, 1, 3, 1, 2, 3],
    perc: 'cistern_drums',
    percGain: 0.19,
    echoMix: 0.34,
    echoTime: 0.375,
    intensity: 1.0
  },

  // 10. Encounter Wipe — Hard cut into hollow negative space & single dying bell
  cistern_wipe: {
    id: 'cistern_wipe',
    label: 'The Cistern — Still Water',
    bpm: 50,
    stepsPerBar: 8,
    chords: [
      [38, 45],
      [38, 45],
      [34, 41],
      [38, 45]
    ],
    melodyA: [
      null, null, null, null, null, null, null, null,
      null, null, 62, null, null, null, null, null,
      null, null, null, null, null, null, null, null,
      null, null, null, null, 57, null, null, null
    ],
    melodyB: [
      null, null, null, null, null, null, null, null,
      null, null, null, null, 58, null, null, null,
      null, null, null, null, null, null, null, null,
      null, null, null, null, null, null, null, null
    ],
    padWave: 'sine',
    padCutoff: 260,
    padGain: 0.13,
    leadVoice: 'bell',
    leadGain: 0.075,
    bassWave: 'sine',
    bassGain: 0.14,
    bassPattern: [1, 0, 0, 0, 0, 0, 0, 0],
    perc: 'none',
    percGain: 0,
    echoMix: 0.65,
    echoTime: 1.0,
    intensity: 0.55
  },

  // 11. Clear / Vault of Echoes — Quiet D-Major resolution of the exact same 4-note Cistern motif!
  cistern_aftermath: {
    id: 'cistern_aftermath',
    label: 'Vault of Echoes — The Cistern at Rest',
    bpm: 62,
    stepsPerBar: 8,
    // Luminous Dmaj9 -> Gmaj7 -> Bm9 -> Asus2 -> Dmaj7 -> G6 -> Em9 -> Aadd9
    chords: [
      [50, 57, 62, 66],
      [43, 50, 55, 59],
      [47, 54, 59, 62],
      [45, 52, 57, 64],
      [50, 57, 62, 66],
      [43, 50, 55, 62],
      [40, 47, 52, 59],
      [45, 52, 57, 61]
    ],
    // The 4-note Cistern motif resolved into radiant Major: D -> A -> B -> F# ([74, 81, 83, 78])!
    melodyA: [
      74, null, null, 81, 83, null, null, 78,
      74, null, null, null, 76, null, 74, null,
      74, null, null, 81, 83, null, 81, null,
      78, null, 76, null, 74, null, null, null
    ],
    melodyB: [
      86, null, null, 81, 83, null, 78, null,
      76, null, 74, null, 71, null, null, null,
      74, null, 78, null, 81, null, 78, null,
      76, null, null, 74, null, null, null, null
    ],
    arp: [
      62, null, 69, null, 71, null, 66, null,
      55, null, 62, null, 66, null, 62, null
    ],
    padWave: 'sine',
    padCutoff: 740,
    padGain: 0.13,
    leadVoice: 'celesta',
    leadGain: 0.14,
    bassWave: 'sine',
    bassGain: 0.13,
    bassPattern: [1, 0, 0, 0, 2, 0, 0, 0],
    perc: 'none',
    percGain: 0,
    echoMix: 0.56,
    echoTime: 0.75,
    intensity: 0.78
  },

  // 12. Stage III — Whispering Gallery (Candlelit marble organ & glassy minor-second whispers)
  cistern_gallery: {
    id: 'cistern_gallery',
    label: 'The Whispering Gallery',
    bpm: 64,
    stepsPerBar: 8,
    // C#m(b9) -> Amaj7#11 -> F#m9 -> G#sus4 -> C#m -> Emaj7 -> Dm(b5) -> G#7
    chords: [
      [49, 56, 61, 64],
      [45, 52, 56, 60],
      [42, 49, 54, 57],
      [44, 51, 56, 61],
      [49, 56, 61, 68],
      [52, 56, 59, 63],
      [50, 56, 60, 64],
      [44, 51, 56, 60]
    ],
    melodyA: [
      73, null, null, 74, 73, null, null, null,
      null, 68, null, 71, 69, null, null, null,
      76, null, 75, null, 73, null, 68, null,
      null, null, 72, null, 68, null, null, null
    ],
    melodyB: [
      80, null, 76, null, 75, null, 73, null,
      71, null, null, 68, 69, null, null, null,
      73, null, 74, null, 76, null, 80, null,
      79, null, 75, null, 73, null, null, null
    ],
    arp: [
      61, null, 68, null, 64, null, 68, null,
      57, null, 64, null, 61, null, 64, null
    ],
    padWave: 'triangle',
    padCutoff: 520,
    padGain: 0.13,
    leadVoice: 'celesta',
    leadGain: 0.13,
    bassWave: 'sine',
    bassGain: 0.14,
    bassPattern: [1, 0, 0, 0, 0, 0, 2, 0],
    perc: 'crystal_tick',
    percGain: 0.06,
    echoMix: 0.58,
    echoTime: 0.75,
    intensity: 0.74
  },

  // 13. Stage V — Abyssal Aqueduct Span (5/4 clockwork counterweight percussion & brass gusts)
  cistern_span: {
    id: 'cistern_span',
    label: 'The Abyssal Aqueduct',
    bpm: 108,
    stepsPerBar: 10,
    // E Phrygian / 5/4 mechanical tension: Em -> Fmaj7 -> Dm -> Em -> G -> F -> Bm7b5 -> Em
    chords: [
      [40, 47, 52, 55],
      [41, 48, 53, 57],
      [38, 45, 50, 53],
      [40, 47, 52, 59],
      [43, 50, 55, 59],
      [41, 48, 53, 57],
      [47, 53, 57, 62],
      [40, 47, 52, 55]
    ],
    melodyA: [
      76, null, 77, null, 76, null, 71, null, 72, null,
      74, null, 71, null, 69, null, null, null, 71, null
    ],
    melodyB: [
      79, null, 77, null, 76, null, 74, null, 72, null,
      71, null, 74, null, 76, null, null, null, 71, null
    ],
    arp: [
      52, 59, 64, 59, 52, 53, 60, 65, 60, 53
    ],
    padWave: 'sawtooth',
    padCutoff: 640,
    padGain: 0.11,
    leadVoice: 'brass',
    leadGain: 0.14,
    bassWave: 'triangle',
    bassGain: 0.17,
    bassPattern: [1, 0, 0, 2, 0, 1, 0, 2, 0, 3],
    perc: 'clockwork',
    percGain: 0.12,
    echoMix: 0.36,
    echoTime: 0.5,
    intensity: 0.84
  },

  // 14. Stage V — Heart Approach Nave (Thin sparse entry bell -> full swelling cathedral motif)
  cistern_heart_approach: {
    id: 'cistern_heart_approach',
    label: 'The Heart Approach — Thin to Swell',
    bpm: 60,
    stepsPerBar: 8,
    chords: [
      [38, 45, 50, 57],
      [46, 53, 58, 62],
      [43, 50, 55, 58],
      [45, 52, 57, 62],
      [38, 45, 50, 57, 65],
      [41, 48, 53, 60, 65],
      [46, 53, 57, 62, 69],
      [45, 52, 57, 64, 69]
    ],
    melodyA: [
      74, null, null, 81, 82, null, null, 77,
      74, null, null, null, 76, null, null, null,
      74, null, null, 81, 82, null, 86, null,
      81, null, 77, null, 74, null, null, null
    ],
    melodyB: [
      74, null, 81, null, 82, null, 86, null,
      84, null, 81, null, 77, null, null, null,
      74, null, 77, null, 82, null, 81, null,
      76, null, 74, null, null, null, null, null
    ],
    arp: [
      62, null, 69, null, 70, null, 65, null,
      58, null, 65, null, 69, null, 62, null
    ],
    padWave: 'sawtooth',
    padCutoff: 880,
    padGain: 0.16,
    leadVoice: 'strings',
    leadGain: 0.14,
    bassWave: 'sine',
    bassGain: 0.16,
    bassPattern: [1, 0, 0, 0, 2, 0, 0, 0],
    perc: 'none',
    percGain: 0,
    echoMix: 0.58,
    echoTime: 0.75,
    intensity: 0.86
  }
};

interface ActiveLayer {
  trackId: Exclude<MusicTrackId, 'silence'>;
  spec: TrackSpec;
  bus: GainNode;
  dryGain: GainNode;
  echoDelay: DelayNode;
  echoFeedback: GainNode;
  echoWet: GainNode;
  nextStepTime: number;
  stepIndex: number;
  barIndex: number;
  cycleIndex: number;
  fadingOut: boolean;
  fadeEndAt: number;
}

export class SoundtrackEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private warmthFilter: BiquadFilterNode | null = null;
  private noiseBuf: AudioBuffer | null = null;

  private active: ActiveLayer | null = null;
  private fading: ActiveLayer[] = [];
  private desiredTrack: MusicTrackId = 'silence';

  private volume = 0.45;
  private enabled = true;
  private muted = false;
  private hushed = false;
  private unlocked = false;
  private destroyed = false;
  private dynamicIntensity = 0; // 0..1 smooth combat/phase intensity lift

  private timerId: number | null = null;

  private ensureContext(): AudioContext | null {
    if (this.destroyed) return null;
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return null;
      try {
        this.ctx = new AudioCtor();
        this.warmthFilter = this.ctx.createBiquadFilter();
        this.warmthFilter.type = 'lowpass';
        this.warmthFilter.frequency.value = 5400;
        this.warmthFilter.Q.value = 0.5;

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0;

        this.warmthFilter.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);

        // Create a reusable short white-noise buffer for subtle percussion textures
        const len = Math.floor(this.ctx.sampleRate * 0.25);
        this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = Math.random() * 2 - 1;
        }
      } catch {
        return null;
      }
    }
    return this.ctx;
  }

  public unlock(): void {
    if (this.destroyed) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.unlocked = true;
    const startPlayback = () => {
      if (this.destroyed) return;
      this.applyMasterGain(0.18);
      if (this.desiredTrack !== 'silence' && (!this.active || this.active.trackId !== this.desiredTrack)) {
        this.transitionTo(this.desiredTrack);
      }
      this.ensureTimer();
    };
    if (ctx.state === 'suspended') {
      ctx.resume().then(startPlayback).catch(() => {});
    } else {
      startPlayback();
    }
  }

  public setConfig(volume: number, enabled: boolean, muted: boolean, hushed: boolean): void {
    const nextVol = Math.max(0, Math.min(1, Number.isFinite(volume) ? volume : 0.45));
    const changed =
      Math.abs(nextVol - this.volume) > 0.002 ||
      enabled !== this.enabled ||
      muted !== this.muted ||
      hushed !== this.hushed;
    this.volume = nextVol;
    this.enabled = enabled;
    this.muted = muted;
    this.hushed = hushed;
    if (changed) {
      this.applyMasterGain(0.45);
    }
  }

  public setTrack(trackId: MusicTrackId, opts?: { fadeSec?: number; hardCut?: boolean }): void {
    if (this.destroyed) return;
    if (trackId === this.desiredTrack) return;
    this.desiredTrack = trackId;
    if (!this.unlocked) return;
    this.transitionTo(trackId, opts);
  }

  public setDynamicIntensity(level: number): void {
    this.dynamicIntensity = Math.max(0, Math.min(1, Number.isFinite(level) ? level : 0));
  }

  public getCurrentTrack(): MusicTrackId {
    return this.desiredTrack;
  }

  public getCurrentTrackLabel(): string {
    if (this.desiredTrack === 'silence') return 'Silent';
    return TRACKS[this.desiredTrack]?.label || this.desiredTrack;
  }

  private applyMasterGain(rampSec: number): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const effective =
      !this.enabled || this.muted || this.volume <= 0.005
        ? 0
        : this.volume * (this.hushed ? 0.16 : 0.78);
    try {
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(effective, now + rampSec);
    } catch {
      this.masterGain.gain.value = effective;
    }
  }

  private transitionTo(trackId: MusicTrackId, opts?: { fadeSec?: number; hardCut?: boolean }): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.warmthFilter) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const isCisternTrack = trackId.startsWith('cistern_');
    const fadeSec = opts?.hardCut
      ? 0.08
      : typeof opts?.fadeSec === 'number'
        ? Math.max(0.08, Math.min(5.0, opts.fadeSec))
        : isCisternTrack
          ? 2.8
          : 2.0;

    // Fade out existing active layer smoothly (or hard-cut on wipe) without ever stacking >1 fading track
    if (this.active) {
      while (this.fading.length >= 1) {
        const stale = this.fading.shift();
        if (stale) {
          try {
            stale.bus.gain.cancelScheduledValues(now);
            stale.bus.gain.value = 0;
            stale.bus.disconnect();
            stale.dryGain.disconnect();
            stale.echoDelay.disconnect();
            stale.echoFeedback.disconnect();
            stale.echoWet.disconnect();
          } catch {
            /* ignore */
          }
        }
      }
      const old = this.active;
      old.fadingOut = true;
      old.fadeEndAt = now + fadeSec + 0.35;
      try {
        old.bus.gain.cancelScheduledValues(now);
        old.bus.gain.setValueAtTime(old.bus.gain.value, now);
        old.bus.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
      } catch {
        old.bus.gain.value = 0;
      }
      this.fading.push(old);
      this.active = null;
    }

    if (trackId === 'silence') return;
    const spec = TRACKS[trackId];
    if (!spec) return;

    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, now);
    bus.gain.linearRampToValueAtTime(spec.intensity, now + fadeSec);

    const dryGain = ctx.createGain();
    dryGain.gain.value = 1 - spec.echoMix * 0.35;

    const beatSec = 60 / spec.bpm;
    const echoDelay = ctx.createDelay(2.0);
    echoDelay.delayTime.value = Math.max(0.12, Math.min(1.4, beatSec * spec.echoTime));

    const echoFilter = ctx.createBiquadFilter();
    echoFilter.type = 'lowpass';
    echoFilter.frequency.value = 1900;

    const echoFeedback = ctx.createGain();
    echoFeedback.gain.value = Math.min(0.48, 0.22 + spec.echoMix * 0.42);

    const echoWet = ctx.createGain();
    echoWet.gain.value = spec.echoMix;

    dryGain.connect(bus);
    echoDelay.connect(echoFilter);
    echoFilter.connect(echoWet);
    echoFilter.connect(echoFeedback);
    echoFeedback.connect(echoDelay);
    echoWet.connect(bus);
    bus.connect(this.warmthFilter);

    this.active = {
      trackId,
      spec,
      bus,
      dryGain,
      echoDelay,
      echoFeedback,
      echoWet,
      nextStepTime: now + 0.08,
      stepIndex: 0,
      barIndex: 0,
      cycleIndex: 0,
      fadingOut: false,
      fadeEndAt: 0
    };

    this.applyMasterGain(0.35);
    this.ensureTimer();
  }

  private ensureTimer(): void {
    if (this.timerId !== null || this.destroyed) return;
    this.timerId = window.setInterval(() => this.tick(), 55);
  }

  private tick(): void {
    if (this.destroyed || !this.ctx) return;
    if (this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;

    // Clean up finished fade-out layers
    for (let i = this.fading.length - 1; i >= 0; i--) {
      const f = this.fading[i];
      if (now >= f.fadeEndAt) {
        try {
          f.bus.disconnect();
          f.dryGain.disconnect();
          f.echoDelay.disconnect();
          f.echoFeedback.disconnect();
          f.echoWet.disconnect();
        } catch {
          /* ignore */
        }
        this.fading.splice(i, 1);
      }
    }

    if (!this.active || !this.enabled || this.muted || this.volume <= 0.005) return;

    const layer = this.active;
    const stepDur = 60 / layer.spec.bpm / 2; // eighth note
    const horizon = now + 0.2;

    // If tab was backgrounded, snap schedule forward without burst-playing missed notes
    if (layer.nextStepTime < now - 0.35) {
      layer.nextStepTime = now + 0.05;
    }

    while (layer.nextStepTime < horizon) {
      this.scheduleStep(layer, layer.nextStepTime, stepDur);
      layer.nextStepTime += stepDur;
      layer.stepIndex++;
      if (layer.stepIndex >= layer.spec.stepsPerBar) {
        layer.stepIndex = 0;
        layer.barIndex = (layer.barIndex + 1) % layer.spec.chords.length;
        if (layer.barIndex === 0) {
          layer.cycleIndex++;
        }
      }
    }
  }

  private scheduleStep(layer: ActiveLayer, t: number, stepDur: number): void {
    if (!this.ctx) return;
    const spec = layer.spec;
    const step = layer.stepIndex;
    const bar = layer.barIndex;
    const chord = spec.chords[bar % spec.chords.length];

    const isSwellTrack = spec.id === 'cistern_heart_approach';
    const dyn = this.dynamicIntensity;

    // 1. Warm evolving pad chord on bar downbeat (overlaps slightly into next bar so loops are seamless!)
    if (step === 0) {
      const barDur = stepDur * spec.stepsPerBar;
      this.playPadChord(layer, chord, t, barDur * 1.18);
    }

    // 2. Bass pulse
    const bassCode = spec.bassPattern[step % spec.bassPattern.length];
    if (bassCode && chord.length > 0) {
      let bassMidi = chord[0] - 12;
      if (bassMidi < 28) bassMidi += 12;
      if (bassCode === 2) bassMidi += 7;
      else if (bassCode === 3) bassMidi += 12;
      if (isSwellTrack) {
        const origBass = spec.bassGain;
        spec.bassGain = origBass * (0.45 + dyn * 0.95);
        this.playBassNote(layer, bassMidi, t, stepDur * 1.7);
        spec.bassGain = origBass;
      } else {
        this.playBassNote(layer, bassMidi, t, stepDur * 1.7);
      }
    }

    // 3. Counter-arpeggio (gentle subtle motion; blooms richer as dynamicIntensity rises)
    if (spec.arp && spec.arp.length > 0) {
      const arpIdx = (bar * spec.stepsPerBar + step) % spec.arp.length;
      const arpMidi = spec.arp[arpIdx];
      if (arpMidi !== null) {
        if (isSwellTrack) {
          if (dyn > 0.2) {
            const swellArp = 0.045 * Math.min(1, (dyn - 0.2) / 0.8);
            this.playVoice(layer, 'harp', arpMidi, t, stepDur * 1.65, swellArp);
          }
        } else {
          const arpVel = (layer.cycleIndex % 2 === 0 ? 0.048 : 0.038) * (1 + dyn * 0.42);
          this.playVoice(layer, 'harp', arpMidi, t, stepDur * 1.65, arpVel);
        }
      }
    }

    // 4. Primary melody — alternates smoothly between phrase A and phrase B across cycles
    //    and adds subtle human velocity/register breath so loops never feel robotic
    const useB = (layer.cycleIndex + (bar >= 4 ? 1 : 0)) % 2 === 1;
    const phrase = useB ? spec.melodyB : spec.melodyA;
    const melIdx = (bar * spec.stepsPerBar + step) % phrase.length;
    const melMidi = phrase[melIdx];
    if (melMidi !== null) {
      // Every 4th cycle on ambient biomes, give the melody a quiet breathing bar for subtlety
      const isAmbient =
        !spec.id.startsWith('boss_') &&
        !spec.id.startsWith('pinnacle_') &&
        !spec.id.startsWith('cistern_warden') &&
        !spec.id.startsWith('cistern_twins') &&
        !spec.id.startsWith('cistern_heart') &&
        spec.id !== 'cistern_vista' &&
        spec.id !== 'cistern_seal';
      const quietBreath = isAmbient && layer.cycleIndex % 4 === 3 && bar % 2 === 1;
      if (!quietBreath) {
        if (isSwellTrack) {
          // Sparse lone bell at west entrance -> swelling cathedral strings as player walks east
          const bellVel = spec.leadGain * (0.28 + (1 - dyn) * 0.22);
          this.playVoice(layer, 'bell', melMidi, t, stepDur * 2.2, bellVel);
          if (dyn > 0.25) {
            const strGain = spec.leadGain * 1.25 * Math.min(1, (dyn - 0.25) / 0.75);
            this.playVoice(layer, 'strings', melMidi, t, stepDur * 2.8, strGain);
          }
          if (dyn > 0.62) {
            const hiGain = spec.leadGain * 0.7 * Math.min(1, (dyn - 0.62) / 0.38);
            this.playVoice(layer, 'strings', melMidi + 12, t, stepDur * 2.6, hiGain);
          }
        } else {
          const humanVel = spec.leadGain * (0.86 + ((step * 17 + bar * 7) % 10) * 0.025) * (1 + dyn * 0.14);
          this.playVoice(layer, spec.leadVoice, melMidi, t, stepDur * 2.4, humanVel);
        }
      }
    }

    // 5. Subtle rhythmic percussion / pulse (scales density cleanly with dynamicIntensity!)
    if (spec.perc !== 'none' && spec.percGain > 0) {
      const dynPercGain = spec.percGain * (1 + dyn * 0.35);
      this.playPerc(layer, step, t, spec.perc, dynPercGain);
    }
  }

  private playPadChord(layer: ActiveLayer, notes: number[], t: number, dur: number): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const spec = layer.spec;
    const isSwellTrack = spec.id === 'cistern_heart_approach';
    const dyn = this.dynamicIntensity;
    const gainScale = isSwellTrack ? 0.35 + dyn * 1.15 : 1;
    const cutoff = isSwellTrack ? 220 + dyn * (spec.padCutoff - 220) * 1.35 : spec.padCutoff;
    const perNoteGain = (spec.padGain * gainScale) / Math.max(2, notes.length);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff * 0.72, t);
    filter.frequency.linearRampToValueAtTime(cutoff, t + dur * 0.42);
    filter.frequency.linearRampToValueAtTime(cutoff * 0.75, t + dur);
    filter.Q.value = 0.7;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(perNoteGain, t + Math.min(0.85, dur * 0.28));
    env.gain.setValueAtTime(perNoteGain * 0.92, t + dur * 0.72);
    env.gain.linearRampToValueAtTime(0.0001, t + dur);

    filter.connect(env);
    env.connect(layer.dryGain);
    env.connect(layer.echoDelay);

    notes.forEach((midi, idx) => {
      const osc = ctx.createOscillator();
      osc.type = spec.padWave;
      const detune = (idx - notes.length / 2) * 3.5;
      osc.frequency.setValueAtTime(midiToHz(midi), t);
      osc.detune.setValueAtTime(detune, t);
      osc.connect(filter);
      osc.start(t);
      osc.stop(t + dur + 0.06);
    });
  }

  private playBassNote(layer: ActiveLayer, midi: number, t: number, dur: number): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const spec = layer.spec;

    const osc = ctx.createOscillator();
    osc.type = spec.bassWave;
    osc.frequency.setValueAtTime(midiToHz(midi), t);

    const flt = ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(spec.bassWave === 'sawtooth' ? 320 : 240, t);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(spec.bassGain, t + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0005, t + dur);

    osc.connect(flt);
    flt.connect(env);
    env.connect(layer.dryGain);

    osc.start(t);
    osc.stop(t + dur + 0.04);
  }

  private playVoice(
    layer: ActiveLayer,
    voice: VoiceKind,
    midi: number,
    t: number,
    dur: number,
    gainPeak: number
  ): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const hz = midiToHz(midi);

    const env = ctx.createGain();
    const flt = ctx.createBiquadFilter();
    flt.type = 'lowpass';

    const osc1 = ctx.createOscillator();
    let osc2: OscillatorNode | null = null;

    if (voice === 'harp' || voice === 'pluck') {
      osc1.type = voice === 'harp' ? 'triangle' : 'sawtooth';
      osc1.frequency.setValueAtTime(hz, t);
      flt.frequency.setValueAtTime(voice === 'harp' ? 2400 : 1800, t);
      flt.frequency.exponentialRampToValueAtTime(480, t + dur);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(gainPeak, t + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0004, t + dur);
    } else if (voice === 'flute') {
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(hz, t);
      osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(hz * 2, t);
      const o2g = ctx.createGain();
      o2g.gain.value = 0.14;
      osc2.connect(o2g);
      o2g.connect(flt);
      flt.frequency.setValueAtTime(1500, t);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(gainPeak, t + 0.12);
      env.gain.linearRampToValueAtTime(gainPeak * 0.72, t + dur * 0.72);
      env.gain.linearRampToValueAtTime(0.0001, t + dur);
    } else if (voice === 'celesta' || voice === 'bell') {
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(hz, t);
      osc2 = ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(hz * (voice === 'bell' ? 2.756 : 3.0), t);
      const o2g = ctx.createGain();
      o2g.gain.setValueAtTime(voice === 'bell' ? 0.28 : 0.18, t);
      o2g.gain.exponentialRampToValueAtTime(0.001, t + dur * 0.45);
      osc2.connect(o2g);
      o2g.connect(flt);
      flt.frequency.setValueAtTime(4200, t);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(gainPeak, t + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0003, t + dur * 1.25);
    } else if (voice === 'brass') {
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(hz, t);
      osc2 = ctx.createOscillator();
      osc2.type = 'sawtooth';
      osc2.frequency.setValueAtTime(hz, t);
      osc2.detune.setValueAtTime(7, t);
      osc2.connect(flt);
      flt.frequency.setValueAtTime(420, t);
      flt.frequency.linearRampToValueAtTime(1650, t + 0.08);
      flt.frequency.exponentialRampToValueAtTime(720, t + dur);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(gainPeak * 0.75, t + 0.045);
      env.gain.exponentialRampToValueAtTime(0.0005, t + dur);
    } else if (voice === 'organ') {
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(hz, t);
      osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(hz * 2, t);
      const o2g = ctx.createGain();
      o2g.gain.value = 0.35;
      osc2.connect(o2g);
      o2g.connect(flt);
      flt.frequency.setValueAtTime(1350, t);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(gainPeak * 0.78, t + 0.035);
      env.gain.setValueAtTime(gainPeak * 0.72, t + dur * 0.78);
      env.gain.linearRampToValueAtTime(0.0001, t + dur);
    } else if (voice === 'void') {
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(hz, t);
      osc2 = ctx.createOscillator();
      osc2.type = 'sawtooth';
      osc2.frequency.setValueAtTime(hz * 0.5, t);
      osc2.detune.setValueAtTime(-11, t);
      const o2g = ctx.createGain();
      o2g.gain.value = 0.32;
      osc2.connect(o2g);
      o2g.connect(flt);
      flt.frequency.setValueAtTime(980, t);
      flt.frequency.exponentialRampToValueAtTime(340, t + dur);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(gainPeak * 0.8, t + 0.09);
      env.gain.exponentialRampToValueAtTime(0.0004, t + dur * 1.15);
    } else {
      // strings
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(hz, t);
      osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(hz, t);
      osc2.detune.setValueAtTime(-6, t);
      osc2.connect(flt);
      flt.frequency.setValueAtTime(1400, t);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(gainPeak * 0.7, t + 0.14);
      env.gain.linearRampToValueAtTime(gainPeak * 0.58, t + dur * 0.75);
      env.gain.linearRampToValueAtTime(0.0001, t + dur * 1.1);
    }

    osc1.connect(flt);
    flt.connect(env);
    env.connect(layer.dryGain);
    env.connect(layer.echoDelay);

    osc1.start(t);
    osc1.stop(t + dur * 1.3 + 0.05);
    if (osc2) {
      osc2.start(t);
      osc2.stop(t + dur * 1.3 + 0.05);
    }
  }

  private playPerc(layer: ActiveLayer, step: number, t: number, style: PercStyle, gain: number): void {
    if (!this.ctx) return;
    const ctx = this.ctx;

    const hitKick = (freqStart: number, freqEnd: number, len: number, vol: number) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freqStart, t);
      osc.frequency.exponentialRampToValueAtTime(freqEnd, t + len);
      env.gain.setValueAtTime(vol, t);
      env.gain.exponentialRampToValueAtTime(0.0005, t + len);
      osc.connect(env);
      env.connect(layer.dryGain);
      osc.start(t);
      osc.stop(t + len + 0.02);
    };

    const hitNoise = (hpHz: number, len: number, vol: number) => {
      if (!this.noiseBuf) return;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const flt = ctx.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(hpHz, t);
      flt.Q.value = 3.2;
      const env = ctx.createGain();
      env.gain.setValueAtTime(vol, t);
      env.gain.exponentialRampToValueAtTime(0.0005, t + len);
      src.connect(flt);
      flt.connect(env);
      env.connect(layer.dryGain);
      src.start(t);
      src.stop(t + len + 0.02);
    };

    if (style === 'soft_pulse') {
      if (step === 0) hitKick(95, 42, 0.18, gain);
      else if (step === 4) hitNoise(1800, 0.04, gain * 0.35);
    } else if (style === 'crystal_tick') {
      if (step === 0 || step === 4) hitKick(110, 46, 0.14, gain * 0.7);
      if (step % 2 === 1) hitNoise(5200, 0.03, gain * 0.45);
    } else if (style === 'anvil') {
      if (step === 0 || step === 4) hitKick(120, 40, 0.18, gain);
      if (step === 2 || step === 6) {
        // Metallic anvil clink
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(step === 2 ? 780 : 940, t);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1900;
        bp.Q.value = 6;
        env.gain.setValueAtTime(gain * 0.55, t);
        env.gain.exponentialRampToValueAtTime(0.0005, t + 0.09);
        osc.connect(bp);
        bp.connect(env);
        env.connect(layer.echoDelay);
        env.connect(layer.dryGain);
        osc.start(t);
        osc.stop(t + 0.11);
      }
      if (step % 2 === 1) hitNoise(3400, 0.025, gain * 0.25);
    } else if (style === 'clockwork') {
      if (step === 0 || step === 4) hitKick(128, 44, 0.15, gain * 0.9);
      // Crisp alternating escapement tick-tock every eighth note
      hitNoise(step % 2 === 0 ? 4400 : 3200, 0.022, gain * (step % 2 === 0 ? 0.5 : 0.32));
    } else if (style === 'void_throb') {
      // 5/4 asymmetric pulse (steps 0, 3, 6, 8)
      if (step === 0 || step === 6) hitKick(86, 32, 0.26, gain * 1.1);
      if (step === 3 || step === 8) hitNoise(1400, 0.06, gain * 0.45);
    } else if (style === 'battle_drums') {
      if (step === 0 || step === 3 || step === 4) hitKick(132, 42, 0.16, gain);
      if (step === 2 || step === 6) hitNoise(2100, 0.065, gain * 0.6);
      if (step % 2 === 1) hitNoise(4600, 0.022, gain * 0.26);
    } else if (style === 'brine_drip') {
      // Atmospheric sunken cistern water droplet pings + distant hollow hull thump
      if (step === 0) hitKick(72, 34, 0.28, gain * 0.65);
      if (step === 3 || step === 6) {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = 'sine';
        const baseHz = step === 3 ? 1180 : 1480;
        osc.frequency.setValueAtTime(baseHz, t);
        osc.frequency.exponentialRampToValueAtTime(baseHz * 1.42, t + 0.055);
        env.gain.setValueAtTime(gain * 0.42, t);
        env.gain.exponentialRampToValueAtTime(0.0004, t + 0.08);
        osc.connect(env);
        env.connect(layer.echoDelay);
        osc.start(t);
        osc.stop(t + 0.09);
      }
    } else if (style === 'cistern_drums') {
      // Deep cathedral war-drums + bronze clang; extra double-kick rolls kick in as dynamicIntensity climbs!
      if (step === 0 || step === 4 || (this.dynamicIntensity > 0.35 && step === 3) || (this.dynamicIntensity > 0.68 && step === 6)) {
        hitKick(124, 38, 0.19, gain * 1.05);
      }
      if (step === 2 || step === 6) {
        hitNoise(1850, 0.075, gain * 0.62);
      }
      if (step === 2 && this.dynamicIntensity > 0.25) {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(660, t);
        env.gain.setValueAtTime(gain * 0.38, t);
        env.gain.exponentialRampToValueAtTime(0.0005, t + 0.12);
        osc.connect(env);
        env.connect(layer.echoDelay);
        env.connect(layer.dryGain);
        osc.start(t);
        osc.stop(t + 0.14);
      }
      if (step % 2 === 1 && this.dynamicIntensity > 0.45) {
        hitNoise(4200, 0.025, gain * 0.32);
      }
    }
  }

  public destroy(): void {
    this.destroyed = true;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.active = null;
    this.fading = [];
  }
}
