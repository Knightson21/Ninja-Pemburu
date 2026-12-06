// Hybrid Ninja Saga Authentic MP3 (Battle Jutsus & Mission Audio) + Organic Shinobi Acoustic Web Audio UI Engine
import {
  MISSION_AUDIO_MP3,
  MISSION_DEFEAT_KO_POOL,
  MISSION_HEAVY_CRIT_POOL,
  MISSION_IMPACT_POOL,
  MISSION_REWARD_CHIME_POOL,
  MISSION_ROAR_POOL,
  MISSION_SLASH_POOL,
  MISSION_ULTIMATE_SURGE_POOL,
  type MissionSfxKey,
} from './missionAudioCatalog';
import {
  CRIT_SOUND_POOL,
  ELEMENT_SOUND_POOLS,
  NINJA_SAGA_SKILL_MP3,
  SKILL_ID_SOUND_MAP,
  SLASH_SOUND_POOL,
  type NinjaSagaSfxKey,
} from './ninjaSagaSkillSounds';

// Japanese Yo-scale pentatonic notes (D5 -> E6) for ascending stat allocation plucks
const YO_PENTATONIC_HZ = [587.33, 659.25, 783.99, 880.0, 987.77, 1174.66, 1318.51];

interface FilteredNoiseOpts {
  pink?: boolean;
  filterType?: BiquadFilterType;
  freqStart: number;
  freqEnd?: number;
  q?: number;
  duration: number;
  gainPeak: number;
  attack?: number;
  delay?: number;
}

interface WoodKnockOpts {
  freqStart: number;
  freqEnd: number;
  duration: number;
  gainPeak: number;
  delay?: number;
  attack?: number;
}

class ShinobiSoundEngine {
  private ctx: AudioContext | null = null;
  private uiBus: GainNode | null = null;
  private whiteNoiseBuf: AudioBuffer | null = null;
  private pinkNoiseBuf: AudioBuffer | null = null;
  private muted: boolean = false;
  private audioCache = new Map<string, HTMLAudioElement[]>();
  private poolIdx = new Map<string, number>();
  private listeners = new Set<() => void>();

  // State for organic anti-repetition & ascending pentatonic feedback
  private statStreak = 0;
  private lastStatTime = 0;
  private lastModalOpenTime = 0;

  constructor() {
    try {
      const savedSfx = localStorage.getItem('legenda_shinobi_muted');
      if (savedSfx === 'true') this.muted = true;
    } catch {
      // ignore storage errors
    }
  }

  private notifyListeners(): void {
    this.listeners.forEach((fn) => {
      try {
        fn();
      } catch {
        // ignore listener errors
      }
    });
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    try {
      localStorage.setItem('legenda_shinobi_muted', String(this.muted));
    } catch {
      // ignore
    }
    this.notifyListeners();
    if (!this.muted) {
      this.playToggle(true);
    }
    return this.muted;
  }

  private getAudioGraph(): { ctx: AudioContext; out: AudioNode } | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      // Master UI acoustic bus with warm gentle compression so layered taps/scrolls never clip
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 18;
      comp.ratio.value = 4;
      comp.attack.value = 0.003;
      comp.release.value = 0.12;

      const master = this.ctx.createGain();
      master.gain.value = 0.88;
      master.connect(comp);
      comp.connect(this.ctx.destination);
      this.uiBus = master;
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.uiBus ? { ctx: this.ctx, out: this.uiBus } : null;
  }

  private getNoiseBuffer(ctx: AudioContext, pink: boolean): AudioBuffer {
    if (pink && this.pinkNoiseBuf && this.pinkNoiseBuf.sampleRate === ctx.sampleRate) {
      return this.pinkNoiseBuf;
    }
    if (!pink && this.whiteNoiseBuf && this.whiteNoiseBuf.sampleRate === ctx.sampleRate) {
      return this.whiteNoiseBuf;
    }

    const length = Math.floor(ctx.sampleRate * 0.65);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    if (!pink) {
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.whiteNoiseBuf = buffer;
      return buffer;
    }

    // Paul Kellet pink noise approximation (warm natural parchment/wood friction spectrum)
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
    this.pinkNoiseBuf = buffer;
    return buffer;
  }

  private jitter(amount = 0.045): number {
    return 1 + (Math.random() * 2 - 1) * amount;
  }

  private triggerFilteredNoise(opts: FilteredNoiseOpts) {
    const graph = this.getAudioGraph();
    if (!graph) return;
    const { ctx, out } = graph;

    const now = ctx.currentTime + (opts.delay ?? 0);
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx, Boolean(opts.pink));

    // Randomize buffer read offset so consecutive rustles/clicks sound organic
    const maxOffset = Math.max(0, src.buffer.duration - opts.duration - 0.05);
    const offset = maxOffset > 0 ? Math.random() * maxOffset : 0;

    const filter = ctx.createBiquadFilter();
    filter.type = opts.filterType ?? 'bandpass';
    filter.Q.setValueAtTime(opts.q ?? 1.4, now);
    filter.frequency.setValueAtTime(Math.max(40, opts.freqStart), now);
    if (opts.freqEnd !== undefined) {
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(40, opts.freqEnd),
        now + opts.duration
      );
    }

    const gain = ctx.createGain();
    const atk = Math.min(opts.attack ?? 0.004, opts.duration * 0.45);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(opts.gainPeak, now + atk);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + opts.duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(out);

    src.start(now, offset, opts.duration + 0.02);
    src.stop(now + opts.duration + 0.025);
  }

  private triggerWoodKnock(opts: WoodKnockOpts) {
    const graph = this.getAudioGraph();
    if (!graph) return;
    const { ctx, out } = graph;

    const now = ctx.currentTime + (opts.delay ?? 0);
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(Math.max(40, opts.freqStart), now);
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(35, opts.freqEnd),
      now + opts.duration
    );

    const gain = ctx.createGain();
    const atk = opts.attack ?? 0.0025;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(opts.gainPeak, now + atk);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + opts.duration);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + opts.duration + 0.015);
  }

  private triggerModalPartials(
    partials: Array<{ freq: number; gain: number; decay: number; freqEnd?: number }>,
    delay = 0
  ) {
    const graph = this.getAudioGraph();
    if (!graph) return;
    const { ctx, out } = graph;
    const now = ctx.currentTime + delay;

    for (const p of partials) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(p.freq, now);
      if (p.freqEnd !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, p.freqEnd), now + p.decay);
      }
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(p.gain, now + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);

      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + p.decay + 0.015);
    }
  }

  /* ============================================================================
   * OVERHAULED ORGANIC SHINOBI UI SOUND EFFECTS (Zero raw triangle/sawtooth bleeps)
   * ============================================================================ */

  /**
   * Subtle crisp walnut-wood / bamboo tap for standard button interactions.
   * Slight micro-pitch variation prevents robotic repetition on rapid clicks.
   */
  public playClick() {
    const j = this.jitter(0.045);
    // Crisp dry wood contact transient
    this.triggerFilteredNoise({
      filterType: 'bandpass',
      freqStart: 2050 * j,
      freqEnd: 1350 * j,
      q: 2.2,
      duration: 0.022,
      gainPeak: 0.14,
      attack: 0.0015,
    });
    // Warm short wooden body knock
    this.triggerWoodKnock({
      freqStart: 420 * j,
      freqEnd: 245 * j,
      duration: 0.036,
      gainPeak: 0.13,
      attack: 0.0018,
    });
  }

  /**
   * Tactile glossy lacquered wooden medallion press (Village Dock & Map Landmarks).
   */
  public playMedallion() {
    const j = this.jitter(0.03);
    // Wooden lacquer clack
    this.triggerFilteredNoise({
      pink: true,
      filterType: 'bandpass',
      freqStart: 1650 * j,
      freqEnd: 920 * j,
      q: 1.8,
      duration: 0.034,
      gainPeak: 0.2,
      attack: 0.002,
    });
    // Resonant double-body hyoshigi wood tone
    this.triggerWoodKnock({
      freqStart: 325 * j,
      freqEnd: 195 * j,
      duration: 0.062,
      gainPeak: 0.17,
    });
    this.triggerWoodKnock({
      freqStart: 880 * j,
      freqEnd: 690 * j,
      duration: 0.04,
      gainPeak: 0.075,
      delay: 0.006,
    });
  }

  /**
   * Classic parchment window open: soft kraft-paper unfurl + gentle wooden frame settle.
   * Includes a tiny 90ms guard so overlapping open calls never double-trigger.
   */
  public playModalOpen() {
    const nowMs = Date.now();
    if (nowMs - this.lastModalOpenTime < 90) return;
    this.lastModalOpenTime = nowMs;

    const j = this.jitter(0.035);
    // Soft upward parchment unfurl rustle
    this.triggerFilteredNoise({
      pink: true,
      filterType: 'bandpass',
      freqStart: 620 * j,
      freqEnd: 1750 * j,
      q: 1.25,
      duration: 0.13,
      gainPeak: 0.22,
      attack: 0.018,
    });
    // Warm cedar roller knock
    this.triggerWoodKnock({
      freqStart: 270 * j,
      freqEnd: 190 * j,
      duration: 0.048,
      gainPeak: 0.12,
    });
    this.triggerWoodKnock({
      freqStart: 520 * j,
      freqEnd: 390 * j,
      duration: 0.045,
      gainPeak: 0.09,
      delay: 0.042,
    });
  }

  /**
   * Crisp rolled ninja scroll unfurl (Mission Hall scrolls & banners).
   */
  public playScrollOpen() {
    const j = this.jitter(0.04);
    // Dry kraft-paper sweep
    this.triggerFilteredNoise({
      pink: false,
      filterType: 'bandpass',
      freqStart: 950 * j,
      freqEnd: 2450 * j,
      q: 1.5,
      duration: 0.14,
      gainPeak: 0.15,
      attack: 0.014,
    });
    // Twin wooden scroll dowel taps
    this.triggerWoodKnock({
      freqStart: 640 * j,
      freqEnd: 420 * j,
      duration: 0.034,
      gainPeak: 0.12,
    });
    this.triggerWoodKnock({
      freqStart: 510 * j,
      freqEnd: 340 * j,
      duration: 0.04,
      gainPeak: 0.11,
      delay: 0.058,
    });
  }

  /**
   * Soft wooden shoji / scroll close thock.
   */
  public playModalClose() {
    const j = this.jitter(0.035);
    // Downward gentle air/paper slide
    this.triggerFilteredNoise({
      pink: true,
      filterType: 'bandpass',
      freqStart: 1320 * j,
      freqEnd: 460 * j,
      q: 1.35,
      duration: 0.095,
      gainPeak: 0.17,
      attack: 0.008,
    });
    // Damped low walnut thock
    this.triggerWoodKnock({
      freqStart: 255 * j,
      freqEnd: 138 * j,
      duration: 0.058,
      gainPeak: 0.15,
      delay: 0.015,
    });
  }

  /**
   * Light dry parchment page flip / folder tab flick (switching tabs or pages).
   */
  public playTabSwitch() {
    const j = this.jitter(0.05);
    this.triggerFilteredNoise({
      pink: false,
      filterType: 'bandpass',
      freqStart: 1850 * j,
      freqEnd: 3250 * j,
      q: 1.85,
      duration: 0.052,
      gainPeak: 0.12,
      attack: 0.004,
    });
    this.triggerWoodKnock({
      freqStart: 760 * j,
      freqEnd: 510 * j,
      duration: 0.022,
      gainPeak: 0.065,
      delay: 0.005,
    });
  }

  /**
   * Clean shinobi gear / jutsu lock-in: crisp cloth/leather snap + metallic steel-slot clasp.
   */
  public playEquip() {
    const j = this.jitter(0.03);
    // Leather/cloth snap
    this.triggerFilteredNoise({
      pink: true,
      filterType: 'bandpass',
      freqStart: 1150 * j,
      freqEnd: 2400 * j,
      q: 1.6,
      duration: 0.048,
      gainPeak: 0.19,
      attack: 0.003,
    });
    // Crisp steel buckle/rivet click
    this.triggerModalPartials(
      [
        { freq: 1380 * j, gain: 0.075, decay: 0.075 },
        { freq: 2240 * j, gain: 0.05, decay: 0.062 },
        { freq: 3420 * j, gain: 0.03, decay: 0.045 },
      ],
      0.014
    );
    // Solid seating thump
    this.triggerWoodKnock({
      freqStart: 280 * j,
      freqEnd: 175 * j,
      duration: 0.045,
      gainPeak: 0.11,
      delay: 0.01,
    });
  }

  /**
   * Soft reverse detach click when unequipping gear, removing a jutsu slot, or resetting points.
   */
  public playUnequip() {
    const j = this.jitter(0.04);
    this.triggerFilteredNoise({
      pink: true,
      filterType: 'bandpass',
      freqStart: 1550 * j,
      freqEnd: 720 * j,
      q: 1.5,
      duration: 0.042,
      gainPeak: 0.15,
      attack: 0.003,
    });
    this.triggerWoodKnock({
      freqStart: 350 * j,
      freqEnd: 195 * j,
      duration: 0.042,
      gainPeak: 0.12,
      delay: 0.008,
    });
  }

  /**
   * Ascending Japanese Yo-pentatonic koto/bamboo chime pluck for spending stat points
   * and selecting elemental affinity.
   */
  public playStatPoint() {
    const nowMs = Date.now();
    if (nowMs - this.lastStatTime > 1100) {
      this.statStreak = 0;
    } else {
      this.statStreak = Math.min(YO_PENTATONIC_HZ.length - 1, this.statStreak + 1);
    }
    this.lastStatTime = nowMs;

    const base = YO_PENTATONIC_HZ[this.statStreak];
    // Soft plectrum pluck transient
    this.triggerFilteredNoise({
      filterType: 'bandpass',
      freqStart: 2600,
      freqEnd: 1500,
      q: 2.0,
      duration: 0.018,
      gainPeak: 0.09,
      attack: 0.001,
    });
    // Warm koto string harmonic resonance
    this.triggerModalPartials([
      { freq: base, gain: 0.12, decay: 0.24 },
      { freq: base * 2, gain: 0.045, decay: 0.14 },
      { freq: base * 3.01, gain: 0.018, decay: 0.08 },
    ]);
  }

  /**
   * Tactile two-state mechanical wood switch clack (Auto-repeat, Speed, Hide Helm, Mute).
   */
  public playToggle(on = true) {
    const j = this.jitter(0.025);
    this.triggerFilteredNoise({
      filterType: 'bandpass',
      freqStart: (on ? 2100 : 1450) * j,
      freqEnd: (on ? 1500 : 950) * j,
      q: 2.1,
      duration: 0.024,
      gainPeak: 0.12,
      attack: 0.0015,
    });
    if (on) {
      this.triggerWoodKnock({
        freqStart: 390 * j,
        freqEnd: 540 * j,
        duration: 0.042,
        gainPeak: 0.11,
      });
    } else {
      this.triggerWoodKnock({
        freqStart: 360 * j,
        freqEnd: 210 * j,
        duration: 0.042,
        gainPeak: 0.11,
      });
    }
  }

  /**
   * Authentic shimmering metallic Ryō / Gold coin clink (zero triangle-wave beeps).
   */
  public playCoin() {
    const j = this.jitter(0.025);
    // First gold coin impact
    this.triggerFilteredNoise({
      filterType: 'highpass',
      freqStart: 3400,
      duration: 0.016,
      gainPeak: 0.08,
      attack: 0.001,
    });
    this.triggerModalPartials([
      { freq: 2380 * j, gain: 0.085, decay: 0.19 },
      { freq: 3860 * j, gain: 0.055, decay: 0.15 },
      { freq: 5620 * j, gain: 0.03, decay: 0.1 },
    ]);
    // Second cascading coin clink
    this.triggerModalPartials(
      [
        { freq: 2890 * j, gain: 0.095, decay: 0.27 },
        { freq: 4640 * j, gain: 0.06, decay: 0.2 },
        { freq: 6680 * j, gain: 0.032, decay: 0.13 },
      ],
      0.068
    );
  }

  /**
   * Blacksmith anvil hammer ring + hot steel steam quench for crafting & +∞ enhancing.
   */
  public playForge() {
    const j = this.jitter(0.03);
    // Sharp steel hammer strike transient
    this.triggerFilteredNoise({
      filterType: 'bandpass',
      freqStart: 2700 * j,
      freqEnd: 1200 * j,
      q: 1.5,
      duration: 0.045,
      gainPeak: 0.24,
      attack: 0.0015,
    });
    // Heavy anvil thud
    this.triggerWoodKnock({
      freqStart: 210 * j,
      freqEnd: 95 * j,
      duration: 0.09,
      gainPeak: 0.19,
    });
    // Ringing metallic iron overtones
    this.triggerModalPartials([
      { freq: 1140 * j, gain: 0.11, decay: 0.34 },
      { freq: 2210 * j, gain: 0.075, decay: 0.26 },
      { freq: 3460 * j, gain: 0.045, decay: 0.18 },
      { freq: 5120 * j, gain: 0.025, decay: 0.12 },
    ]);
    // Brief quenching steam hiss
    this.triggerFilteredNoise({
      pink: true,
      filterType: 'highpass',
      freqStart: 2300,
      freqEnd: 1400,
      q: 0.9,
      duration: 0.19,
      gainPeak: 0.12,
      attack: 0.02,
      delay: 0.075,
    });
  }

  /**
   * Soft muted hollow wood double-thud for locked/insufficient Gold/invalid actions.
   */
  public playError() {
    this.triggerWoodKnock({
      freqStart: 188,
      freqEnd: 118,
      duration: 0.055,
      gainPeak: 0.16,
    });
    this.triggerWoodKnock({
      freqStart: 152,
      freqEnd: 96,
      duration: 0.075,
      gainPeak: 0.15,
      delay: 0.068,
    });
    this.triggerFilteredNoise({
      pink: true,
      filterType: 'lowpass',
      freqStart: 520,
      duration: 0.05,
      gainPeak: 0.11,
      delay: 0.065,
    });
  }

  /* ============================================================================
   * AUTHENTIC NINJA SAGA MP3 BATTLE & JUTSU SOUND ENGINE
   * ============================================================================ */

  private playAudioUrl(url: string, volume = 0.65, delayMs = 0, playbackRate = 1) {
    if (this.muted || typeof window === 'undefined' || typeof Audio === 'undefined') return;
    if (!url) return;

    const trigger = () => {
      if (this.muted) return;
      let pool = this.audioCache.get(url);
      if (!pool) {
        pool = [];
        this.audioCache.set(url, pool);
      }

      // Reuse an idle audio node or spawn up to 4 concurrent voices per clip
      let el = pool.find((a) => a.paused || a.ended);
      if (!el) {
        if (pool.length < 4) {
          el = new Audio(url);
          el.preload = 'auto';
          pool.push(el);
        } else {
          el = pool[0];
        }
      }

      try {
        el.currentTime = 0;
        el.volume = Math.max(0, Math.min(1, volume));
        el.playbackRate = Math.max(0.65, Math.min(1.5, playbackRate));
        const p = el.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            // Silently ignore autoplay block before first gesture
          });
        }
      } catch {
        // ignore audio errors
      }
    };

    if (delayMs > 0) {
      window.setTimeout(trigger, delayMs);
    } else {
      trigger();
    }
  }

  /**
   * Plays an authentic uploaded Ninja Saga MP3 skill sound clip using a lightweight
   * overlapping HTMLAudioElement pool so fast multi-hit combos never clip or stutter.
   */
  public playSkillClip(key: NinjaSagaSfxKey, volume = 0.65, delayMs = 0, playbackRate = 1) {
    const url = NINJA_SAGA_SKILL_MP3[key];
    if (!url) return;
    this.playAudioUrl(url, volume, delayMs, playbackRate);
  }

  public playMissionClip(key: MissionSfxKey, volume = 0.65, delayMs = 0, playbackRate = 1) {
    const url = MISSION_AUDIO_MP3[key];
    if (!url) return;
    this.playAudioUrl(url, volume, delayMs, playbackRate);
  }

  private nextFromPool<T extends string>(poolKey: string, items: readonly T[]): T {
    const idx = this.poolIdx.get(poolKey) ?? 0;
    this.poolIdx.set(poolKey, (idx + 1) % items.length);
    return items[idx % items.length];
  }

  public playSlash() {
    const key = this.nextFromPool('slash', SLASH_SOUND_POOL);
    this.playSkillClip(key, 0.62);
  }

  /**
   * Plays the authentic Ninja Saga MP3 skill sequence for a jutsu.
   * When `skillId` is supplied, uses its exact multi-stage signature recipe;
   * otherwise cycles cleanly through the element/category MP3 pool.
   */
  public playJutsu(element: string, skillId?: string) {
    if (skillId && SKILL_ID_SOUND_MAP[skillId]) {
      for (const step of SKILL_ID_SOUND_MAP[skillId]) {
        this.playSkillClip(
          step.key,
          step.volume ?? 0.68,
          step.delayMs ?? 0,
          step.playbackRate ?? 1
        );
      }
      return;
    }

    const pool = ELEMENT_SOUND_POOLS[element] ?? ELEMENT_SOUND_POOLS.taijutsu;
    const key = this.nextFromPool(`el_${element}`, pool);
    this.playSkillClip(key, 0.68);
  }

  public playSprintDash() {
    this.playSkillClip('windGale', 0.34, 0, 1.24);
  }

  public playBackhop() {
    this.playSkillClip('windGale', 0.28, 0, 1.32);
  }

  public playStun() {
    this.playSkillClip('sealSnap', 0.64);
    this.playSkillClip('shrineBell', 0.48, 80);
  }

  public playCrit() {
    const key = this.nextFromPool('crit', CRIT_SOUND_POOL);
    this.playSkillClip(key, 0.74);
  }

  public playHeal() {
    this.playSkillClip('shrineBell', 0.56);
    this.playSkillClip('auraSurge', 0.52, 90);
  }

  public playDodge() {
    this.playSkillClip('windGale', 0.45);
  }

  public playVictory() {
    const notes = [587.33, 659.25, 880.0, 1174.66]; // D5 -> E5 -> A5 -> D6 (Yo pentatonic)
    notes.forEach((hz, idx) => {
      const delay = idx * 0.095;
      const isFinal = idx === notes.length - 1;
      this.triggerModalPartials(
        [
          { freq: hz, gain: isFinal ? 0.13 : 0.095, decay: isFinal ? 0.62 : 0.28 },
          { freq: hz * 2.0, gain: isFinal ? 0.05 : 0.036, decay: isFinal ? 0.34 : 0.16 },
          { freq: hz * 3.01, gain: 0.018, decay: 0.12 },
        ],
        delay
      );
    });
    this.triggerModalPartials(
      [
        { freq: 146.83, freqEnd: 110.0, gain: 0.11, decay: 0.24 },
        { freq: 293.66, gain: 0.04, decay: 0.14 },
      ],
      0.28
    );
  }

  /**
   * Somber temple taiko + damped bronze gong cadence (replaces old sawtooth synth notes).
   */
  public playDefeat() {
    this.playSkillClip('subBassBoom', 0.52);
    const cadence = [293.66, 261.63, 220.0]; // D4 -> C4 -> A3
    cadence.forEach((hz, idx) => {
      this.triggerModalPartials(
        [
          { freq: hz, freqEnd: hz * 0.985, gain: 0.11, decay: 0.48 },
          { freq: hz * 1.98, gain: 0.035, decay: 0.28 },
          { freq: hz * 2.76, gain: 0.018, decay: 0.18 },
        ],
        idx * 0.22
      );
    });
  }

  public playLevelUp() {
    const arpeggio = [440.0, 587.33, 659.25, 880.0, 1174.66]; // A4 -> D5 -> E5 -> A5 -> D6
    arpeggio.forEach((hz, idx) => {
      const isTop = idx === arpeggio.length - 1;
      this.triggerModalPartials(
        [
          { freq: hz, gain: isTop ? 0.12 : 0.085, decay: isTop ? 0.55 : 0.22 },
          { freq: hz * 2.0, gain: isTop ? 0.048 : 0.03, decay: isTop ? 0.3 : 0.12 },
          { freq: hz * 4.02, gain: 0.015, decay: 0.11 },
        ],
        idx * 0.068
      );
    });
  }

  /** Menacing beast/chakra roar when a boss monster telegraphs a heavy organ attack */
  public playTelegraphCharge() {
    this.playSkillClip('beastRoar', 0.68);
  }

  /** Sharp steel clash + explosive shockwave when breaking a charging organ interrupts a telegraph */
  public playTelegraphInterrupt() {
    this.playSkillClip('swordClang', 0.72);
    this.playSkillClip('groundSlam', 0.68, 90);
  }

  /* ============================================================================
   * NINJA SAGA MISSION SFX SYSTEM (SFX ONLY — BGM REMOVED)
   * ============================================================================ */

  // --- Mission Hall UI & Contract Selection Cues ---

  public playMissionHallOpen() {
    this.playMissionClip('shamisenFanfare', 0.44);
    this.playMissionClip('subtleTap', 0.34, 40);
  }

  public playMissionRankSelect(rank: 'D' | 'C' | 'B' | 'A' | 'S') {
    if (rank === 'S') {
      this.playMissionClip('auraSeismicSwell', 0.36);
      this.playMissionClip('shamisenFanfare', 0.5, 90);
      return;
    }
    if (rank === 'A') {
      this.playMissionClip('auraSpiritSwell', 0.38);
      this.playMissionClip('metalClink', 0.46, 55);
      return;
    }
    if (rank === 'B') {
      this.playMissionClip('shamisenFanfare', 0.46);
      this.playMissionClip('dropPop', 0.38, 60);
      return;
    }
    if (rank === 'C') {
      this.playMissionClip('metalClink', 0.44);
      this.playMissionClip('quickZip', 0.42, 45);
      return;
    }
    // Rank D
    this.playMissionClip('subtleTap', 0.5);
    this.playMissionClip('quickZip', 0.4, 35);
  }

  public playMissionUiTap() {
    this.playMissionClip('subtleTap', 0.48);
  }

  public playMissionAllyAction(action: 'equip' | 'unequip' | 'hire') {
    if (action === 'hire') {
      this.playMissionClip('rewardSparkle', 0.56);
      this.playMissionClip('blessingBell', 0.44, 90);
      return;
    }
    if (action === 'equip') {
      this.playMissionClip('metalClink', 0.5);
      this.playMissionClip('quickZip', 0.36, 45);
      return;
    }
    this.playMissionClip('dropPop', 0.48);
  }

  public playMissionLaunch(rank?: 'D' | 'C' | 'B' | 'A' | 'S') {
    this.playMissionClip('hyoshigiClappers', 0.62);
    this.playMissionClip('windSwoop', 0.46, 140);
    if (rank === 'A' || rank === 'S') {
      this.playMissionClip('auraSpiritSwell', 0.32, 220);
    }
  }

  // --- Mission Battle Intro, Combat SFX & Completion Cues ---

  public playMissionBattleIntro(rank?: 'D' | 'C' | 'B' | 'A' | 'S') {
    this.playMissionClip('shamisenFanfare', 0.5);
    if (rank === 'B' || rank === 'A' || rank === 'S') {
      const roar = this.nextFromPool('mission_roar', MISSION_ROAR_POOL);
      this.playMissionClip(roar, 0.38, 180);
    }
  }

  public playMissionSlash() {
    const key = this.nextFromPool('mission_slash', MISSION_SLASH_POOL);
    this.playMissionClip(key, 0.58);
  }

  public playMissionImpact() {
    const key = this.nextFromPool('mission_impact', MISSION_IMPACT_POOL);
    this.playMissionClip(key, 0.56);
  }

  public playMissionCrit() {
    const key = this.nextFromPool('mission_crit', MISSION_HEAVY_CRIT_POOL);
    this.playMissionClip(key, 0.7);
  }

  public playMissionEnemyKo() {
    const key = this.nextFromPool('mission_ko', MISSION_DEFEAT_KO_POOL);
    this.playMissionClip(key, 0.58);
  }

  public playMissionEnemyRoar() {
    const key = this.nextFromPool('mission_roar', MISSION_ROAR_POOL);
    this.playMissionClip(key, 0.54);
  }

  public playMissionUltimateAccent() {
    const key = this.nextFromPool('mission_ult', MISSION_ULTIMATE_SURGE_POOL);
    this.playMissionClip(key, 0.42);
  }

  public playMissionVictory() {
    this.playMissionClip('shamisenFanfare', 0.68);
    const chime = this.nextFromPool('mission_win_chime', MISSION_REWARD_CHIME_POOL);
    this.playMissionClip(chime, 0.6, 240);
    this.playMissionClip('blessingBell', 0.44, 460);
  }

  public playMissionDefeat() {
    this.playMissionClip('powerDrop', 0.66);
    this.playMissionClip('auraSeismicSwell', 0.4, 180);
  }
}

export const soundFx = new ShinobiSoundEngine();
