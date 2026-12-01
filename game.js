(() => {
  'use strict';

  // =========================================================================
  // Constants & Logical Dimensions
  // =========================================================================
  const LOGICAL_W = 900;
  const LOGICAL_H = 340;
  const GROUND_Y = 286;

  const BASE_SPEED = 390;       // px/sec at start
  const MAX_SPEED = 940;        // px/sec cap
  const SPEED_ACCEL = 11.5;     // px/sec^2

  const GRAVITY = 2450;
  const JUMP_VELOCITY = -800;
  const FAST_FALL_MULT = 3.1;
  const SHORT_HOP_MULT = 2.0;

  const JUMP_BUFFER_MS = 115;
  const COYOTE_MS = 55;
  const RESTART_COOLDOWN_MS = 320;

  const STORAGE_HIGH_SCORE = 'dino_run_high_score_v1';
  const STORAGE_MUTED = 'dino_run_muted_v1';

  // =========================================================================
  // Pixel-Art Sprite Matrices
  // 'X' = primary ink, 'A' = accent color, 'E' = eye/cutout (sky), '.' = empty
  // =========================================================================
  const DINO_STAND = [
    '..........XXXXXXXX..',
    '.........XXXXXXXXXX.',
    '.........XXEXXXXXXX.',
    '.........XXXXXXXXXX.',
    '.........XXXXXXXXXX.',
    '.........XXXXX......',
    '.........XXXXXXXXX..',
    '........XXXXXX......',
    'X......XXXXXXXX.....',
    'X.....XXXXXXXXXX....',
    'XX...XXXXXXXXXXXA...',
    'XXX..XXXXXXXXX..A...',
    'XXXXXXXXXXXXXX......',
    '.XXXXXXXXXXXXX......',
    '..XXXXXXXXXXX.......',
    '...XXXXXXXXX........',
    '....XXXXXXX.........',
    '.....XX..XX.........',
    '.....XX..XX.........',
    '.....XX..XX.........',
    '.....XXX.XXX........',
  ];

  const DINO_RUN_1 = [
    '..........XXXXXXXX..',
    '.........XXXXXXXXXX.',
    '.........XXEXXXXXXX.',
    '.........XXXXXXXXXX.',
    '.........XXXXXXXXXX.',
    '.........XXXXX......',
    '.........XXXXXXXXX..',
    '........XXXXXX......',
    'X......XXXXXXXX.....',
    'X.....XXXXXXXXXX....',
    'XX...XXXXXXXXXXXA...',
    'XXX..XXXXXXXXX..A...',
    'XXXXXXXXXXXXXX......',
    '.XXXXXXXXXXXXX......',
    '..XXXXXXXXXXX.......',
    '...XXXXXXXXX........',
    '....XXXXXXX.........',
    '.....XX..XX.........',
    '.....XX...XX........',
    '.....XXX............',
    '....................',
  ];

  const DINO_RUN_2 = [
    '..........XXXXXXXX..',
    '.........XXXXXXXXXX.',
    '.........XXEXXXXXXX.',
    '.........XXXXXXXXXX.',
    '.........XXXXXXXXXX.',
    '.........XXXXX......',
    '.........XXXXXXXXX..',
    '........XXXXXX......',
    'X......XXXXXXXX.....',
    'X.....XXXXXXXXXX....',
    'XX...XXXXXXXXXXXA...',
    'XXX..XXXXXXXXX..A...',
    'XXXXXXXXXXXXXX......',
    '.XXXXXXXXXXXXX......',
    '..XXXXXXXXXXX.......',
    '...XXXXXXXXX........',
    '....XXXXXXX.........',
    '.....XX..XX.........',
    '....XX...XX.........',
    '.........XXX........',
    '....................',
  ];

  const DINO_DEAD = [
    '..........XXXXXXXX..',
    '.........XXXXXXXXXX.',
    '.........XEEXXXXXXX.',
    '.........XEEXXXXXXX.',
    '.........XXXXXXXXXX.',
    '.........XXXXX......',
    '.........XXXXXXXXX..',
    '........XXXXXX......',
    'X......XXXXXXXX.....',
    'X.....XXXXXXXXXX....',
    'XX...XXXXXXXXXXXA...',
    'XXX..XXXXXXXXX..A...',
    'XXXXXXXXXXXXXX......',
    '.XXXXXXXXXXXXX......',
    '..XXXXXXXXXXX.......',
    '...XXXXXXXXX........',
    '....XXXXXXX.........',
    '.....XX..XX.........',
    '.....XX..XX.........',
    '.....XX..XX.........',
    '.....XXX.XXX........',
  ];

  const DINO_DUCK_1 = [
    '................XXXXXXXX..',
    '...............XXXXXXXXXX.',
    'X.............XXXEXXXXXXX.',
    'XX....XXXXXXXXXXXXXXXXXXX.',
    'XXXX.XXXXXXXXXXXXXXXXXXXX.',
    '.XXXXXXXXXXXXXXXXXX.......',
    '..XXXXXXXXXXXXXXXXXXXXX...',
    '...XXXXXXXXXXXXXXXX.......',
    '....XXXXXXXXXXXXXA........',
    '.....XXXXXXXXXX..A........',
    '......XX....XX............',
    '......XX.....XX...........',
    '......XXX.................',
  ];

  const DINO_DUCK_2 = [
    '................XXXXXXXX..',
    '...............XXXXXXXXXX.',
    'X.............XXXEXXXXXXX.',
    'XX....XXXXXXXXXXXXXXXXXXX.',
    'XXXX.XXXXXXXXXXXXXXXXXXXX.',
    '.XXXXXXXXXXXXXXXXXX.......',
    '..XXXXXXXXXXXXXXXXXXXXX...',
    '...XXXXXXXXXXXXXXXX.......',
    '....XXXXXXXXXXXXXA........',
    '.....XXXXXXXXXX..A........',
    '......XX....XX............',
    '.....XX.....XX............',
    '............XXX...........',
  ];

  const PTERO_UP = [
    '.......XX...........',
    '......XXX...........',
    '.....XXXX...........',
    '....XXXXX...........',
    '...XXXXXX...........',
    '..XXXXXXX...........',
    'AXXXXXXXXXXXXXX.....',
    '.XXXXXXXXXXXXXXXXX..',
    '.....XXXXXXXXXXXXXXX',
    '.......XXXXXXXXX....',
    '.........XXXXX......',
  ];

  const PTERO_DOWN = [
    '....................',
    '....................',
    'AXXXXX..............',
    '.XXXXXXXXXXXXXX.....',
    '....XXXXXXXXXXXXXX..',
    '.....XXXXXXXXXXXXXXX',
    '......XXXXXXXXX.....',
    '......XXXXX.........',
    '.....XXXX...........',
    '....XXX.............',
    '...XX...............',
  ];

  // =========================================================================
  // Color Helpers for Day -> Sunset -> Night -> Dawn Cycle
  // =========================================================================
  const PALETTE_DAY = {
    sky: [250, 246, 237],
    ink: [37, 34, 30],
    inkSoft: [154, 144, 130],
    mesaFar: [233, 224, 208],
    mesaNear: [222, 210, 191],
    cloud: [235, 228, 214],
    accent: [200, 90, 50],
    cactus: [53, 89, 64],
    cactusHi: [75, 118, 86],
  };

  const PALETTE_DUSK = {
    sky: [242, 212, 186],
    ink: [45, 33, 30],
    inkSoft: [156, 117, 100],
    mesaFar: [219, 178, 152],
    mesaNear: [199, 150, 126],
    cloud: [245, 226, 206],
    accent: [209, 78, 42],
    cactus: [54, 72, 57],
    cactusHi: [78, 99, 79],
  };

  const PALETTE_NIGHT = {
    sky: [24, 29, 39],
    ink: [236, 231, 220],
    inkSoft: [111, 114, 125],
    mesaFar: [33, 40, 54],
    mesaNear: [42, 50, 67],
    cloud: [44, 52, 70],
    accent: [224, 122, 82],
    cactus: [110, 168, 130],
    cactusHi: [142, 198, 160],
  };

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpColor(c1, c2, t) {
    const r = Math.round(lerp(c1[0], c2[0], t));
    const g = Math.round(lerp(c1[1], c2[1], t));
    const b = Math.round(lerp(c1[2], c2[2], t));
    return `rgb(${r}, ${g}, ${b})`;
  }

  function blendPalettes(p1, p2, t) {
    const out = {};
    for (const key of Object.keys(p1)) {
      out[key] = lerpColor(p1[key], p2[key], t);
    }
    return out;
  }

  function getCyclePalette(score) {
    // Cycle every 1400 points:
    // 0..520 Day | 520..650 Day->Dusk | 650..760 Dusk->Night | 760..1220 Night | 1220..1310 Night->Dusk | 1310..1400 Dusk->Day
    const phase = score % 1400;
    let palette;
    let nightAmount = 0;

    if (phase < 520) {
      palette = blendPalettes(PALETTE_DAY, PALETTE_DAY, 0);
      nightAmount = 0;
    } else if (phase < 650) {
      const t = (phase - 520) / 130;
      palette = blendPalettes(PALETTE_DAY, PALETTE_DUSK, t);
      nightAmount = t * 0.2;
    } else if (phase < 760) {
      const t = (phase - 650) / 110;
      palette = blendPalettes(PALETTE_DUSK, PALETTE_NIGHT, t);
      nightAmount = 0.2 + t * 0.8;
    } else if (phase < 1220) {
      palette = blendPalettes(PALETTE_NIGHT, PALETTE_NIGHT, 0);
      nightAmount = 1;
    } else if (phase < 1310) {
      const t = (phase - 1220) / 90;
      palette = blendPalettes(PALETTE_NIGHT, PALETTE_DUSK, t);
      nightAmount = 1 - t * 0.8;
    } else {
      const t = (phase - 1310) / 90;
      palette = blendPalettes(PALETTE_DUSK, PALETTE_DAY, t);
      nightAmount = 0.2 * (1 - t);
    }

    return { palette, nightAmount };
  }

  // =========================================================================
  // Retro Web Audio Synthesizer
  // =========================================================================
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = localStorage.getItem(STORAGE_MUTED) === '1';
    }

    ensureContext() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    toggleMute() {
      this.muted = !this.muted;
      localStorage.setItem(STORAGE_MUTED, this.muted ? '1' : '0');
      return this.muted;
    }

    playJump() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(660, now + 0.085);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    }

    playMilestone() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [880, 1174.66]; // A5 -> D6
      notes.forEach((freq, i) => {
        const start = now + i * 0.09;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.075, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.13);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.14);
      });
    }

    playCrash() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // Low descending square thud
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.22);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);

      // Short noise burst
      const bufferSize = Math.floor(ctx.sampleRate * 0.12);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.08, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      noise.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noise.start(now);
    }
  }

  // =========================================================================
  // DOM Elements
  // =========================================================================
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  const elScore = document.getElementById('current-score');
  const elHighScore = document.getElementById('high-score');
  const elSpeed = document.getElementById('speed-readout');
  const elStartPrompt = document.getElementById('start-prompt');
  const elPauseOverlay = document.getElementById('pause-overlay');
  const elGameOverOverlay = document.getElementById('gameover-overlay');
  const elGameOverKicker = document.getElementById('gameover-kicker');
  const elFinalScore = document.getElementById('final-score');
  const elFinalBest = document.getElementById('final-best');

  const btnPause = document.getElementById('btn-pause');
  const iconPause = document.getElementById('icon-pause');
  const iconPlay = document.getElementById('icon-play');
  const btnMute = document.getElementById('btn-mute');
  const iconSoundOn = document.getElementById('icon-sound-on');
  const iconSoundOff = document.getElementById('icon-sound-off');
  const btnResume = document.getElementById('btn-resume');
  const btnRestart = document.getElementById('btn-restart');
  const btnTouchJump = document.getElementById('btn-touch-jump');
  const btnTouchDuck = document.getElementById('btn-touch-duck');

  const sound = new SoundEngine();

  // =========================================================================
  // Game State
  // =========================================================================
  const STATE = {
    IDLE: 'IDLE',
    PLAYING: 'PLAYING',
    PAUSED: 'PAUSED',
    GAME_OVER: 'GAME_OVER',
  };

  let state = STATE.IDLE;
  let score = 0;
  let highScore = Number(localStorage.getItem(STORAGE_HIGH_SCORE) || 0);
  let lastMilestone = 0;
  let speed = BASE_SPEED;
  let gameOverAt = 0;
  let shakeTime = 0;
  let isNewHighScore = false;
  let lastTime = 0;
  let elapsed = 0;

  // Input flags
  const input = {
    jumpHeld: false,
    duckHeld: false,
    jumpBufferUntil: 0,
  };

  // Player (Dino)
  const DINO_PIXEL = 2.6;
  const DINO_STAND_W = DINO_STAND[0].length * DINO_PIXEL; // 52
  const DINO_STAND_H = DINO_STAND.length * DINO_PIXEL;    // 54.6
  const DINO_DUCK_W = DINO_DUCK_1[0].length * DINO_PIXEL; // 67.6
  const DINO_DUCK_H = DINO_DUCK_1.length * DINO_PIXEL;    // 33.8

  const dino = {
    x: 78,
    y: GROUND_Y,
    vy: 0,
    onGround: true,
    ducking: false,
    coyoteUntil: 0,
    strideTimer: 0,
    strideFrame: 0,
    blinkTimer: 2.4,
    blinking: false,
    dustTimer: 0,
  };

  // World entities
  let obstacles = [];
  let nextObstacleDist = 340;
  let particles = [];
  let groundBumps = [];
  let clouds = [];
  let stars = [];
  let mesaOffsetFar = 0;
  let mesaOffsetNear = 0;
  let moonX = LOGICAL_W * 0.78;

  // =========================================================================
  // Initialization & World Generators
  // =========================================================================
  function initDecor() {
    groundBumps = [];
    for (let i = 0; i < 42; i++) {
      groundBumps.push({
        x: Math.random() * LOGICAL_W,
        y: GROUND_Y + 6 + Math.random() * 24,
        w: 2 + Math.floor(Math.random() * 8),
        h: Math.random() > 0.7 ? 2 : 1.5,
      });
    }

    clouds = [];
    for (let i = 0; i < 5; i++) {
      clouds.push({
        x: i * 210 + Math.random() * 90,
        y: 44 + Math.random() * 88,
        scale: 0.75 + Math.random() * 0.55,
        speedMult: 0.11 + Math.random() * 0.08,
      });
    }

    stars = [];
    for (let i = 0; i < 28; i++) {
      stars.push({
        x: Math.random() * LOGICAL_W,
        y: 24 + Math.random() * 140,
        size: Math.random() > 0.75 ? 2.5 : 1.5,
        twinkleOffset: Math.random() * Math.PI * 2,
      });
    }
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.max(1, Math.round(rect.width * dpr));
    const targetH = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
  }

  function formatScore(val) {
    return String(Math.floor(val)).padStart(5, '0');
  }

  function syncMuteUI() {
    iconSoundOn.hidden = sound.muted;
    iconSoundOff.hidden = !sound.muted;
    btnMute.setAttribute('aria-label', sound.muted ? 'Unmute sound' : 'Mute sound');
  }

  function syncPauseUI() {
    const isPaused = state === STATE.PAUSED;
    iconPause.hidden = isPaused;
    iconPlay.hidden = !isPaused;
    btnPause.setAttribute('aria-label', isPaused ? 'Resume game' : 'Pause game');
    elPauseOverlay.classList.toggle('is-visible', isPaused);
  }

  function updateScoreUI() {
    elScore.textContent = formatScore(score);
    elHighScore.textContent = formatScore(highScore);
    const speedRatio = (speed / BASE_SPEED).toFixed(1);
    elSpeed.textContent = `SPEED ${speedRatio}x`;
  }

  // =========================================================================
  // Particle Spawner
  // =========================================================================
  function spawnDust(x, y, count, spreadVx = 120) {
    for (let i = 0; i < count; i++) {
      particles.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y - Math.random() * 4,
        vx: -speed * 0.28 + (Math.random() - 0.5) * spreadVx,
        vy: -30 - Math.random() * 95,
        size: 2 + Math.random() * 3.5,
        life: 0.25 + Math.random() * 0.25,
        maxLife: 0.5,
      });
    }
  }

  // =========================================================================
  // Obstacle Factory
  // =========================================================================
  function createObstacle() {
    // Pterodactyls appear after score 280
    const canSpawnPtero = score >= 280;
    const isPtero = canSpawnPtero && Math.random() < 0.27;

    if (isPtero) {
      const pixel = 2.3;
      const w = PTERO_UP[0].length * pixel;
      const h = PTERO_UP.length * pixel;
      // Three fair flight altitudes:
      // 0 = low (jump over), 1 = mid (duck under or jump over), 2 = high (run/duck under)
      const altitudes = [
        GROUND_Y - h - 8,   // low
        GROUND_Y - h - 38,  // mid (duckable!)
        GROUND_Y - h - 66,  // high
      ];
      const tier = Math.floor(Math.random() * altitudes.length);
      return {
        type: 'ptero',
        x: LOGICAL_W + 30,
        y: altitudes[tier],
        w,
        h,
        pixel,
        flapTimer: 0,
        flapFrame: 0,
        speedBonus: 1.08,
      };
    }

    // Cactus cluster (1, 2, or 3 cacti depending on speed/score)
    const maxCount = score > 350 ? 3 : score > 120 ? 2 : 1;
    const count = 1 + Math.floor(Math.random() * maxCount);
    const items = [];
    let totalW = 0;
    let maxH = 0;

    for (let i = 0; i < count; i++) {
      const tall = Math.random() > 0.45;
      const cw = tall ? 24 : 18;
      const ch = tall ? 50 + Math.floor(Math.random() * 10) : 34 + Math.floor(Math.random() * 8);
      const armLeft = Math.random() > 0.2;
      const armRight = Math.random() > 0.2;
      items.push({
        offsetX: totalW,
        w: cw,
        h: ch,
        armLeft,
        armRight,
        armLeftY: 0.34 + Math.random() * 0.2,
        armRightY: 0.26 + Math.random() * 0.24,
      });
      totalW += cw + 3;
      if (ch > maxH) maxH = ch;
    }
    totalW -= 3;

    return {
      type: 'cactus',
      x: LOGICAL_W + 30,
      y: GROUND_Y - maxH,
      w: totalW,
      h: maxH,
      items,
      speedBonus: 1,
    };
  }

  // =========================================================================
  // Game Flow Controls
  // =========================================================================
  function startRun() {
    state = STATE.PLAYING;
    score = 0;
    lastMilestone = 0;
    speed = BASE_SPEED;
    isNewHighScore = false;
    obstacles = [];
    particles = [];
    nextObstacleDist = 360;

    dino.y = GROUND_Y;
    dino.vy = 0;
    dino.onGround = true;
    dino.ducking = false;
    dino.strideTimer = 0;
    dino.strideFrame = 0;

    elStartPrompt.classList.add('is-hidden');
    elGameOverOverlay.classList.remove('is-visible');
    document.body.classList.remove('theme-night');
    syncPauseUI();
    updateScoreUI();
  }

  function triggerJump(nowMs) {
    if (state === STATE.IDLE) {
      startRun();
      executeJump();
      return;
    }
    if (state === STATE.GAME_OVER) {
      if (nowMs - gameOverAt >= RESTART_COOLDOWN_MS) {
        startRun();
        executeJump();
      }
      return;
    }
    if (state === STATE.PAUSED) {
      togglePause();
      return;
    }

    // Active play: jump immediately if grounded or within coyote window, else buffer
    if (dino.onGround || nowMs <= dino.coyoteUntil) {
      executeJump();
    } else {
      input.jumpBufferUntil = nowMs + JUMP_BUFFER_MS;
    }
  }

  function executeJump() {
    dino.vy = JUMP_VELOCITY;
    dino.onGround = false;
    dino.ducking = false;
    dino.coyoteUntil = 0;
    input.jumpBufferUntil = 0;
    spawnDust(dino.x + 18, GROUND_Y, 7, 150);
    sound.playJump();
  }

  function togglePause() {
    if (state === STATE.PLAYING) {
      state = STATE.PAUSED;
      syncPauseUI();
    } else if (state === STATE.PAUSED) {
      state = STATE.PLAYING;
      lastTime = performance.now();
      syncPauseUI();
    }
  }

  function triggerGameOver() {
    state = STATE.GAME_OVER;
    gameOverAt = performance.now();
    shakeTime = 0.24;
    sound.playCrash();

    const finalInt = Math.floor(score);
    if (finalInt > highScore) {
      highScore = finalInt;
      isNewHighScore = true;
      localStorage.setItem(STORAGE_HIGH_SCORE, String(highScore));
    }

    updateScoreUI();
    elFinalScore.textContent = formatScore(finalInt);
    elFinalBest.textContent = formatScore(highScore);
    elGameOverKicker.textContent = isNewHighScore ? 'New High Score!' : 'Game Over';
    elGameOverOverlay.classList.add('is-visible');
  }

  // =========================================================================
  // Collision Detection (Forgiving Arcade Hitboxes)
  // =========================================================================
  function getDinoHitbox() {
    if (dino.ducking && dino.onGround) {
      return {
        x: dino.x + 10,
        y: dino.y - DINO_DUCK_H + 6,
        w: DINO_DUCK_W - 18,
        h: DINO_DUCK_H - 9,
      };
    }
    return {
      x: dino.x + 11,
      y: dino.y - DINO_STAND_H + 7,
      w: DINO_STAND_W - 22,
      h: DINO_STAND_H - 13,
    };
  }

  function getObstacleHitbox(ob) {
    if (ob.type === 'ptero') {
      return {
        x: ob.x + 6,
        y: ob.y + 6,
        w: ob.w - 12,
        h: ob.h - 11,
      };
    }
    return {
      x: ob.x + 4,
      y: ob.y + 5,
      w: ob.w - 8,
      h: ob.h - 6,
    };
  }

  function rectsOverlap(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }

  // =========================================================================
  // Update Loop
  // =========================================================================
  function update(dt, nowMs) {
    elapsed += dt;

    if (shakeTime > 0) {
      shakeTime = Math.max(0, shakeTime - dt);
    }

    // Idle blinking & drifting clouds
    if (state === STATE.IDLE) {
      dino.blinkTimer -= dt;
      if (dino.blinkTimer <= 0) {
        dino.blinking = !dino.blinking;
        dino.blinkTimer = dino.blinking ? 0.14 : 2.2 + Math.random() * 2.5;
      }
      for (const c of clouds) {
        c.x -= 20 * c.speedMult * dt * 4;
        if (c.x < -80) c.x = LOGICAL_W + 60;
      }
      return;
    }

    if (state !== STATE.PLAYING) {
      return;
    }

    // Speed & score progression
    speed = Math.min(MAX_SPEED, speed + SPEED_ACCEL * dt);
    score += (speed / BASE_SPEED) * 11.5 * dt;

    // Check 100-point milestones
    const currentMilestone = Math.floor(score / 100);
    if (currentMilestone > lastMilestone && currentMilestone > 0) {
      lastMilestone = currentMilestone;
      sound.playMilestone();
      elScore.classList.remove('milestone-flash');
      void elScore.offsetWidth; // restart CSS animation
      elScore.classList.add('milestone-flash');
    }

    // Sync night class on body
    const { nightAmount } = getCyclePalette(score);
    document.body.classList.toggle('theme-night', nightAmount > 0.52);

    // Dino physics
    const wasOnGround = dino.onGround;
    dino.ducking = input.duckHeld && dino.onGround;

    if (!dino.onGround) {
      let g = GRAVITY;
      if (input.duckHeld) {
        g *= FAST_FALL_MULT;
        if (dino.vy < 480) dino.vy = Math.max(dino.vy, 480);
      } else if (!input.jumpHeld && dino.vy < -240) {
        g *= SHORT_HOP_MULT;
      }

      dino.vy += g * dt;
      dino.y += dino.vy * dt;

      if (dino.y >= GROUND_Y) {
        dino.y = GROUND_Y;
        dino.vy = 0;
        dino.onGround = true;
        spawnDust(dino.x + 20, GROUND_Y, 6, 130);

        // Execute buffered jump if pressed right before landing
        if (nowMs <= input.jumpBufferUntil) {
          executeJump();
        }
      }
    } else if (wasOnGround) {
      dino.coyoteUntil = nowMs + COYOTE_MS;
    }

    // Running animation & subtle footstep dust
    if (dino.onGround) {
      const strideInterval = Math.max(0.055, 0.115 - (speed - BASE_SPEED) * 0.00008);
      dino.strideTimer += dt;
      if (dino.strideTimer >= strideInterval) {
        dino.strideTimer = 0;
        dino.strideFrame = 1 - dino.strideFrame;
      }
      dino.dustTimer += dt;
      if (dino.dustTimer >= 0.13) {
        dino.dustTimer = 0;
        spawnDust(dino.x + 12, GROUND_Y, 1, 45);
      }
    }

    // Parallax scenery
    mesaOffsetFar = (mesaOffsetFar + speed * 0.09 * dt) % LOGICAL_W;
    mesaOffsetNear = (mesaOffsetNear + speed * 0.22 * dt) % LOGICAL_W;
    moonX -= speed * 0.015 * dt;
    if (moonX < -40) moonX = LOGICAL_W + 40;

    for (const c of clouds) {
      c.x -= speed * c.speedMult * dt;
      if (c.x < -90) {
        c.x = LOGICAL_W + 50 + Math.random() * 140;
        c.y = 38 + Math.random() * 95;
      }
    }

    for (const b of groundBumps) {
      b.x -= speed * dt;
      if (b.x + b.w < 0) {
        b.x = LOGICAL_W + Math.random() * 40;
        b.y = GROUND_Y + 6 + Math.random() * 24;
      }
    }

    // Obstacles
    nextObstacleDist -= speed * dt;
    if (nextObstacleDist <= 0) {
      obstacles.push(createObstacle());
      // Fair gap scales with speed so every obstacle is humanly clearable
      const minGap = 250 + (speed - BASE_SPEED) * 0.42;
      const maxGap = minGap + 240;
      nextObstacleDist = minGap + Math.random() * (maxGap - minGap);
    }

    const dinoBox = getDinoHitbox();
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const ob = obstacles[i];
      ob.x -= speed * ob.speedBonus * dt;

      if (ob.type === 'ptero') {
        ob.flapTimer += dt;
        if (ob.flapTimer >= 0.16) {
          ob.flapTimer = 0;
          ob.flapFrame = 1 - ob.flapFrame;
        }
      }

      if (rectsOverlap(dinoBox, getObstacleHitbox(ob))) {
        triggerGameOver();
        return;
      }

      if (ob.x + ob.w < -40) {
        obstacles.splice(i, 1);
      }
    }

    // Dust particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
      }
    }

    updateScoreUI();
  }

  // =========================================================================
  // Rendering Helpers
  // =========================================================================
  function drawPixelSprite(matrix, x, y, pixelSize, colors) {
    const startX = Math.round(x);
    const startY = Math.round(y);
    for (let row = 0; row < matrix.length; row++) {
      const line = matrix[row];
      for (let col = 0; col < line.length; col++) {
        const ch = line[col];
        if (ch === '.') continue;
        if (ch === 'X') ctx.fillStyle = colors.ink;
        else if (ch === 'A') ctx.fillStyle = colors.accent;
        else if (ch === 'E') ctx.fillStyle = colors.eye;
        ctx.fillRect(
          startX + col * pixelSize,
          startY + row * pixelSize,
          Math.ceil(pixelSize),
          Math.ceil(pixelSize)
        );
      }
    }
  }

  function drawMesas(offset, baseY, color, heights) {
    ctx.fillStyle = color;
    const segW = LOGICAL_W / heights.length;
    for (let repeat = 0; repeat < 2; repeat++) {
      const startX = -offset + repeat * LOGICAL_W;
      ctx.beginPath();
      ctx.moveTo(startX, baseY);
      for (let i = 0; i < heights.length; i++) {
        const x1 = startX + i * segW;
        const h = heights[i];
        ctx.lineTo(x1 + segW * 0.16, baseY - h);
        ctx.lineTo(x1 + segW * 0.72, baseY - h);
        ctx.lineTo(x1 + segW, baseY - h * 0.25);
      }
      ctx.lineTo(startX + LOGICAL_W, baseY);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawCloud(c, color) {
    ctx.fillStyle = color;
    const x = Math.round(c.x);
    const y = Math.round(c.y);
    const s = c.scale;
    ctx.fillRect(x, y, 42 * s, 10 * s);
    ctx.fillRect(x + 8 * s, y - 6 * s, 26 * s, 8 * s);
    ctx.fillRect(x + 15 * s, y - 11 * s, 12 * s, 6 * s);
    ctx.fillRect(x - 6 * s, y + 4 * s, 54 * s, 6 * s);
  }

  function drawCactusCluster(ob, palette) {
    for (const c of ob.items) {
      const cx = Math.round(ob.x + c.offsetX);
      const bottomY = GROUND_Y;
      const topY = bottomY - c.h;
      const trunkW = Math.round(c.w * 0.42);
      const trunkX = cx + Math.round((c.w - trunkW) / 2);

      // Main trunk
      ctx.fillStyle = palette.cactus;
      ctx.fillRect(trunkX, topY + 3, trunkW, c.h - 3);
      ctx.fillRect(trunkX + 2, topY, trunkW - 4, 4);

      // Highlight rib
      ctx.fillStyle = palette.cactusHi;
      ctx.fillRect(trunkX + 2, topY + 4, Math.max(2, Math.floor(trunkW * 0.28)), c.h - 8);

      // Arms
      ctx.fillStyle = palette.cactus;
      const armW = Math.max(4, Math.round(trunkW * 0.68));
      if (c.armLeft) {
        const ay = Math.round(topY + c.h * c.armLeftY);
        const armH = Math.round(c.h * 0.34);
        ctx.fillRect(cx, ay - armH + armW, armW, armH);
        ctx.fillRect(cx, ay, trunkX - cx + 1, armW);
      }
      if (c.armRight) {
        const ay = Math.round(topY + c.h * c.armRightY);
        const armH = Math.round(c.h * 0.32);
        const rx = cx + c.w - armW;
        ctx.fillRect(rx, ay - armH + armW, armW, armH);
        ctx.fillRect(trunkX + trunkW - 1, ay, rx - (trunkX + trunkW) + armW, armW);
      }
    }
  }

  function render() {
    resizeCanvas();

    const scaleX = canvas.width / LOGICAL_W;
    const scaleY = canvas.height / LOGICAL_H;

    ctx.save();
    ctx.scale(scaleX, scaleY);

    // Subtle impact shake on collision
    if (shakeTime > 0) {
      const mag = (shakeTime / 0.24) * 5.5;
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    const { palette, nightAmount } = getCyclePalette(score);

    // 1. Sky
    ctx.fillStyle = palette.sky;
    ctx.fillRect(-10, -10, LOGICAL_W + 20, LOGICAL_H + 20);

    // 2. Stars & Crescent Moon (visible at night)
    if (nightAmount > 0.05) {
      ctx.save();
      for (const st of stars) {
        const twinkle = 0.55 + 0.45 * Math.sin(elapsed * 2.6 + st.twinkleOffset);
        ctx.globalAlpha = nightAmount * twinkle * 0.85;
        ctx.fillStyle = palette.ink;
        ctx.fillRect(st.x, st.y, st.size, st.size);
      }

      // Crescent Moon
      ctx.globalAlpha = nightAmount * 0.9;
      ctx.fillStyle = palette.ink;
      ctx.beginPath();
      ctx.arc(moonX, 64, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = palette.sky;
      ctx.beginPath();
      ctx.arc(moonX + 6, 60, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3. Clouds
    for (const c of clouds) {
      drawCloud(c, palette.cloud);
    }

    // 4. Parallax Desert Mesas
    drawMesas(mesaOffsetFar, GROUND_Y, palette.mesaFar, [36, 54, 24, 62, 32, 48]);
    drawMesas(mesaOffsetNear, GROUND_Y, palette.mesaNear, [18, 28, 12, 34, 20, 26, 14, 30]);

    // 5. Ground line & desert pebbles
    ctx.fillStyle = palette.ink;
    ctx.fillRect(0, GROUND_Y, LOGICAL_W, 2.5);
    ctx.fillStyle = palette.inkSoft;
    for (const b of groundBumps) {
      ctx.fillRect(Math.round(b.x), Math.round(b.y), b.w, b.h);
    }

    // 6. Dust particles
    ctx.fillStyle = palette.inkSoft;
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife) * 0.7;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      ctx.restore();
    }

    // 7. Obstacles
    for (const ob of obstacles) {
      if (ob.type === 'cactus') {
        drawCactusCluster(ob, palette);
      } else {
        const sprite = ob.flapFrame === 0 ? PTERO_UP : PTERO_DOWN;
        drawPixelSprite(sprite, ob.x, ob.y, ob.pixel, {
          ink: palette.ink,
          accent: palette.accent,
          eye: palette.sky,
        });
      }
    }

    // 8. Dino
    let dinoMatrix;
    let drawY;
    if (state === STATE.GAME_OVER) {
      dinoMatrix = DINO_DEAD;
      drawY = dino.y - DINO_STAND_H;
    } else if (dino.ducking && dino.onGround) {
      dinoMatrix = dino.strideFrame === 0 ? DINO_DUCK_1 : DINO_DUCK_2;
      drawY = dino.y - DINO_DUCK_H;
    } else if (!dino.onGround || state === STATE.IDLE) {
      dinoMatrix = DINO_STAND;
      drawY = dino.y - DINO_STAND_H;
    } else {
      dinoMatrix = dino.strideFrame === 0 ? DINO_RUN_1 : DINO_RUN_2;
      drawY = dino.y - DINO_STAND_H;
    }

    // Idle eye blink fills eye pixel with ink
    const eyeColor = state === STATE.IDLE && dino.blinking ? palette.ink : palette.sky;
    drawPixelSprite(dinoMatrix, dino.x, drawY, DINO_PIXEL, {
      ink: palette.ink,
      accent: palette.accent,
      eye: eyeColor,
    });

    ctx.restore();
  }

  // =========================================================================
  // Main Animation Loop
  // =========================================================================
  function loop(nowMs) {
    if (!lastTime) lastTime = nowMs;
    const dt = Math.min(0.05, Math.max(0, (nowMs - lastTime) / 1000));
    lastTime = nowMs;

    update(dt, nowMs);
    render();
    requestAnimationFrame(loop);
  }

  // =========================================================================
  // Event Listeners (Keyboard, Pointer, Touch, Visibility)
  // =========================================================================
  window.addEventListener('keydown', (e) => {
    const code = e.code;

    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
      e.preventDefault();
      if (!e.repeat) {
        input.jumpHeld = true;
        triggerJump(performance.now());
      }
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      e.preventDefault();
      input.duckHeld = true;
    } else if (code === 'KeyP' || code === 'Escape') {
      if (state === STATE.PLAYING || state === STATE.PAUSED) {
        e.preventDefault();
        togglePause();
      }
    } else if (code === 'KeyM') {
      sound.toggleMute();
      syncMuteUI();
    } else if (code === 'Enter' && state === STATE.GAME_OVER) {
      e.preventDefault();
      if (performance.now() - gameOverAt >= RESTART_COOLDOWN_MS) {
        startRun();
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    const code = e.code;
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
      input.jumpHeld = false;
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      input.duckHeld = false;
    }
  });

  // Canvas pointer click/tap to jump or start
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    input.jumpHeld = true;
    triggerJump(performance.now());
  });

  window.addEventListener('pointerup', () => {
    input.jumpHeld = false;
  });

  // Mobile Touch Controls
  btnTouchJump.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    btnTouchJump.classList.add('is-active');
    input.jumpHeld = true;
    triggerJump(performance.now());
  });

  const releaseJump = () => {
    btnTouchJump.classList.remove('is-active');
    input.jumpHeld = false;
  };
  btnTouchJump.addEventListener('pointerup', releaseJump);
  btnTouchJump.addEventListener('pointercancel', releaseJump);
  btnTouchJump.addEventListener('pointerleave', releaseJump);

  btnTouchDuck.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    btnTouchDuck.classList.add('is-active');
    input.duckHeld = true;
  });

  const releaseDuck = () => {
    btnTouchDuck.classList.remove('is-active');
    input.duckHeld = false;
  };
  btnTouchDuck.addEventListener('pointerup', releaseDuck);
  btnTouchDuck.addEventListener('pointercancel', releaseDuck);
  btnTouchDuck.addEventListener('pointerleave', releaseDuck);

  // HUD & Overlay Buttons
  btnPause.addEventListener('click', () => {
    if (state === STATE.PLAYING || state === STATE.PAUSED) {
      togglePause();
    }
    btnPause.blur();
  });

  btnResume.addEventListener('click', () => {
    togglePause();
    btnResume.blur();
  });

  btnRestart.addEventListener('click', () => {
    startRun();
    btnRestart.blur();
  });

  btnMute.addEventListener('click', () => {
    sound.toggleMute();
    syncMuteUI();
    btnMute.blur();
  });

  // Auto-pause when tab goes into background
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state === STATE.PLAYING) {
      togglePause();
    }
  });

  window.addEventListener('resize', resizeCanvas);

  // =========================================================================
  // Boot
  // =========================================================================
  initDecor();
  syncMuteUI();
  syncPauseUI();
  updateScoreUI();
  resizeCanvas();
  requestAnimationFrame(loop);
})();
