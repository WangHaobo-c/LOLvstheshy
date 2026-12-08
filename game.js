(() => {
  "use strict";

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const startOverlay = document.getElementById("start-overlay");
  const menuOverlay = document.getElementById("menu-overlay");
  const endOverlay = document.getElementById("end-overlay");
  const endModal = document.getElementById("end-modal");
  const endEyebrow = document.getElementById("end-eyebrow");
  const endTitle = document.getElementById("end-title");
  const endDesc = document.getElementById("end-desc");
  const btnNextLevel = document.getElementById("btn-next-level");
  const daveLayer = document.getElementById("dave-layer");
  const daveActor = document.getElementById("dave-actor");
  const daveImg = document.getElementById("dave-img");
  const daveText = document.getElementById("dave-text");
  const dialogStageTag = document.getElementById("dialog-stage-tag");

  // Perspective grid aligned to painted 1376x726 Front Yard backgrounds
  const ROW_Y = [166, 267, 374, 486, 600, 724];
  const COLS = 9;
  const ROWS = 5;
  const PEA_DAMAGE = 20;           // Normal Zombie = 200 HP (10 Peas), Mordekaiser = 600 HP (30 Peas = 3x)
  const NORMAL_ZOMBIE_BITE = 30;   // Mordekaiser Mace Smash = 60 DMG (2x Normal Zombie attack!)

  // Hero Definitions
  const HERO_DEFS = {
    uzi: {
      id: "uzi",
      cost: 50,
      cdMax: 5.0,
      cardKey: "uzi_card",
      spriteKey: "uzi_normal"
    },
    bin: {
      id: "bin",
      cost: 100,
      cdMax: 15.0,
      cardKey: "bin_card",
      spriteKey: "bin_box_full"
    },
    knight: {
      id: "knight",
      cost: 100,
      cdMax: 5.0,
      cardKey: "knight_card",
      spriteKey: "knight_normal"
    }
  };

  // Level Definitions
  const LEVELS = {
    "1-1": {
      id: "1-1",
      nextId: "1-2",
      bgKey: "bg_day_1_1",
      activeRows: [2],
      startTrophies: 150,
      deck: ["knight"],
      daveLines: [
        "兄弟们！门外全是姜丝大军，冲着咱们的全球总决赛奖杯来了！",
        "点击天上掉落的【世界赛奖杯】收集经费，攒够 100 即可部署【knight】上场防守！",
        "knight 每发射三次灵体婴儿就会进入完全隐身，下一击阿卡丽显形砍出三倍伤害！准备迎战！"
      ],
      waves: [
        { t: 5.0, type: "normal", row: 2 },
        { t: 18.0, type: "normal", row: 2 },
        { t: 31.0, type: "normal", row: 2 },
        { t: 35.5, type: "normal", row: 2 },
        { t: 49.0, type: "flag", row: 2, isHugeWave: true },
        { t: 51.0, type: "normal", row: 2 },
        { t: 53.5, type: "normal", row: 2 },
        { t: 56.2, type: "normal", row: 2 }
      ]
    },
    "1-2": {
      id: "1-2",
      nextId: "1-3",
      bgKey: "bg_day_1_2",
      activeRows: [1, 2, 3],
      startTrophies: 100,
      deck: ["uzi", "knight"],
      daveLines: [
        "兄弟们！第二关草坪扩成三路了！【Uzi】带着奖杯来充当向日葵了，只要 50 经费就能定时产出世界赛奖杯！",
        "但千万小心新登场的【TheShy 铁男】！他拥有三倍血量和两倍巨锤伤害，还会放 E 技能【断魂一扼】！",
        "铁男一抬手就会伸出幽冥鬼爪，把远处的选手无伤拉到他面前举锤爆砸！赶紧种 Uzi 攒经费布防吧！"
      ],
      waves: [
        { t: 8.0, type: "normal", row: 2 },
        { t: 20.0, type: "normal", row: 1 },
        { t: 31.0, type: "normal", row: 3 },
        { t: 41.0, type: "normal", row: 1 },
        { t: 48.0, type: "morde", row: 2 },
        { t: 56.0, type: "normal", row: 3 },
        { t: 65.0, type: "normal", row: 2 },
        { t: 70.0, type: "morde", row: 1 },
        { t: 76.0, type: "normal", row: 3 },
        { t: 90.0, type: "flag", row: 2, isHugeWave: true },
        { t: 92.0, type: "normal", row: 1 },
        { t: 93.5, type: "morde", row: 3 },
        { t: 95.5, type: "normal", row: 2 },
        { t: 98.0, type: "morde", row: 1 },
        { t: 100.5, type: "normal", row: 3 },
        { t: 103.0, type: "normal", row: 2 }
      ]
    },
    "1-3": {
      id: "1-3",
      nextId: null,
      bgKey: "bg_day_full",
      activeRows: [0, 1, 2, 3, 4],
      startTrophies: 125,
      deck: ["uzi", "bin", "knight"],
      daveLines: [
        "兄弟们！第三关五路草坪全开，对面姜丝和铁男大军的数量也全面升级了！",
        "这把咱们迎来了前排重装【钢背兽 Bin】（100经费，冷却为普通选手3倍）！种下后用鼠标【点他一下】就能随时转身切形态！",
        "【钢背形态】拥有坚果级超强防御；切【健身形态】防御变为普通选手两倍，并打出近战三连拳+抱架缓冲！看准时机切形态抗伤输出！"
      ],
      waves: [
        { t: 9.0, type: "normal", row: 2 },
        { t: 21.0, type: "normal", row: 0 },
        { t: 31.0, type: "normal", row: 4 },
        { t: 40.0, type: "normal", row: 1 },
        { t: 46.0, type: "normal", row: 3 },
        { t: 53.0, type: "morde", row: 2 },
        { t: 60.0, type: "normal", row: 0 },
        { t: 65.0, type: "normal", row: 4 },
        { t: 72.0, type: "morde", row: 1 },
        { t: 76.0, type: "normal", row: 3 },
        { t: 82.0, type: "normal", row: 2 },
        { t: 88.0, type: "morde", row: 4 },
        { t: 93.0, type: "normal", row: 0 },
        { t: 97.0, type: "normal", row: 1 },
        // Grand 5-Lane Final Huge Wave!
        { t: 110.0, type: "flag", row: 2, isHugeWave: true },
        { t: 111.5, type: "normal", row: 0 },
        { t: 113.0, type: "morde", row: 3 },
        { t: 114.5, type: "normal", row: 4 },
        { t: 116.5, type: "morde", row: 1 },
        { t: 118.5, type: "normal", row: 2 },
        { t: 120.5, type: "normal", row: 0 },
        { t: 122.5, type: "morde", row: 4 },
        { t: 124.5, type: "normal", row: 3 },
        { t: 126.5, type: "normal", row: 1 }
      ]
    }
  };

  function lawnEdgesAtY(y) {
    const t = Math.max(0, Math.min(1, (y - 166) / (724 - 166)));
    return {
      left: 244 + t * (196 - 244),
      right: 1149 + t * (1191 - 1149)
    };
  }

  function getCellRect(row, col) {
    const y1 = ROW_Y[row];
    const y2 = ROW_Y[row + 1];
    const ym = (y1 + y2) * 0.5;
    const { left, right } = lawnEdgesAtY(ym);
    const cw = (right - left) / COLS;
    return {
      x: left + col * cw,
      y: y1,
      w: cw,
      h: y2 - y1,
      cx: left + (col + 0.5) * cw,
      cy: ym,
      footY: y2 - 14
    };
  }

  function screenToCell(x, y) {
    if (y < ROW_Y[0] || y >= ROW_Y[ROWS]) return null;
    let row = -1;
    for (let r = 0; r < ROWS; r++) {
      if (y >= ROW_Y[r] && y < ROW_Y[r + 1]) {
        row = r;
        break;
      }
    }
    if (row < 0) return null;
    const { left, right } = lawnEdgesAtY(y);
    if (x < left || x >= right) return null;
    const col = Math.floor(((x - left) / (right - left)) * COLS);
    if (col < 0 || col >= COLS) return null;
    return { row, col };
  }

  // Load bundled assets
  const ASSETS = window.GAME_ASSETS || {};
  const images = {};
  Object.keys(ASSETS).forEach((k) => {
    if (k === "sion_ult" || k === "morde_e" || k === "bgm") return;
    const im = new Image();
    im.src = ASSETS[k];
    images[k] = im;
  });

  if (ASSETS.krystal) daveImg.src = ASSETS.krystal;
  if (ASSETS.worlds_crest) {
    document.querySelectorAll(".worlds-crest-img").forEach((el) => {
      el.src = ASSETS.worlds_crest;
    });
  }
  if (ASSETS.worlds_mark) {
    document.querySelectorAll(".pause-mark-img, .dialog-mark").forEach((el) => {
      el.src = ASSETS.worlds_mark;
    });
    const link = document.createElement("link");
    link.rel = "icon";
    link.href = ASSETS.worlds_mark;
    document.head.appendChild(link);
  }

  if (location.protocol.startsWith("http") && location.hostname === "127.0.0.1") {
    setInterval(() => {
      fetch("/ping", { method: "POST", keepalive: true }).catch(() => {});
    }, 3000);
    window.addEventListener("pagehide", () => {
      if (navigator.sendBeacon) navigator.sendBeacon("/quit", "1");
    });
  }

  // ==================== 双通道音量控制系统 (BGM + SFX + 本地持久化) ====================
  const AUDIO_STORAGE_KEY = "lol_pvz_audio_v1";
  const audioCfg = {
    allMuted: false,
    bgmVol: 65,     // 0..100
    bgmMuted: false,
    sfxVol: 80,     // 0..100
    sfxMuted: false
  };
  try {
    const savedAudio = JSON.parse(localStorage.getItem(AUDIO_STORAGE_KEY) || "null");
    if (savedAudio && typeof savedAudio === "object") {
      if (typeof savedAudio.allMuted === "boolean") audioCfg.allMuted = savedAudio.allMuted;
      if (typeof savedAudio.bgmVol === "number") audioCfg.bgmVol = Math.max(0, Math.min(100, Math.round(savedAudio.bgmVol)));
      if (typeof savedAudio.bgmMuted === "boolean") audioCfg.bgmMuted = savedAudio.bgmMuted;
      if (typeof savedAudio.sfxVol === "number") audioCfg.sfxVol = Math.max(0, Math.min(100, Math.round(savedAudio.sfxVol)));
      if (typeof savedAudio.sfxMuted === "boolean") audioCfg.sfxMuted = savedAudio.sfxMuted;
    }
  } catch (_) {}

  function saveAudioCfg() {
    try {
      localStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify(audioCfg));
    } catch (_) {}
  }

  function effectiveBgmVolume() {
    if (audioCfg.allMuted || audioCfg.bgmMuted || audioCfg.bgmVol <= 0) return 0;
    // Map 0..100% smoothly to 0..0.75 HTMLAudio gain so 100% is rich and crisp without clipping
    return Math.min(1, (audioCfg.bgmVol / 100) * 0.75);
  }

  function effectiveSfxMultiplier() {
    if (audioCfg.allMuted || audioCfg.sfxMuted || audioCfg.sfxVol <= 0) return 0;
    // 80% = 1.0x baseline SFX loudness; 100% = 1.25x boosted
    return audioCfg.sfxVol / 80;
  }

  // WebAudio + Extracted Audio Players
  let audioCtx = null;
  let sfxMasterGain = null;
  const activeSfxEls = new Set();

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        audioCtx = new AC();
        sfxMasterGain = audioCtx.createGain();
        sfxMasterGain.gain.value = effectiveSfxMultiplier();
        sfxMasterGain.connect(audioCtx.destination);
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
  }

  function playBundledAudio(key, baseVolume = 0.88) {
    ensureAudio();
    const mult = effectiveSfxMultiplier();
    if (mult <= 0.001) return;
    if (ASSETS[key]) {
      try {
        const a = new Audio(ASSETS[key]);
        a._baseVol = baseVolume;
        a.volume = Math.max(0, Math.min(1, baseVolume * mult));
        activeSfxEls.add(a);
        const cleanup = () => activeSfxEls.delete(a);
        a.addEventListener("ended", cleanup, { once: true });
        a.addEventListener("error", cleanup, { once: true });
        a.play().catch(cleanup);
      } catch (_) {}
    }
  }

  // ==================== 背景音乐 BGM（《突然的陀螺》循环播放） ====================
  let bgmEl = null;
  let bgmFadeTimer = null;

  function getBgm() {
    if (!bgmEl && ASSETS.bgm) {
      bgmEl = new Audio(ASSETS.bgm);
      bgmEl.loop = true;
      bgmEl.volume = effectiveBgmVolume();
    }
    return bgmEl;
  }

  function fadeBgmTo(target, ms, pauseAtEnd = false) {
    const el = getBgm();
    if (!el) return;
    if (bgmFadeTimer) clearInterval(bgmFadeTimer);
    const start = el.volume;
    const steps = Math.max(1, Math.round(ms / 30));
    let i = 0;
    bgmFadeTimer = setInterval(() => {
      i++;
      el.volume = Math.max(0, Math.min(1, start + (target - start) * (i / steps)));
      if (i >= steps) {
        clearInterval(bgmFadeTimer);
        bgmFadeTimer = null;
        if (pauseAtEnd) el.pause();
      }
    }, 30);
  }

  function playBgm(restart = false) {
    const el = getBgm();
    if (!el) return;
    if (restart) el.currentTime = 0;
    const target = effectiveBgmVolume();
    if (target <= 0.001) {
      if (bgmFadeTimer) {
        clearInterval(bgmFadeTimer);
        bgmFadeTimer = null;
      }
      el.volume = 0;
      el.pause();
      return;
    }
    el.play().catch(() => {});
    fadeBgmTo(target, 360);
  }

  function pauseBgm() {
    if (bgmEl && !bgmEl.paused) fadeBgmTo(0, 280, true);
  }

  function applyLiveAudioVolumes() {
    const sfxMult = effectiveSfxMultiplier();
    if (sfxMasterGain && audioCtx) {
      sfxMasterGain.gain.setValueAtTime(sfxMult, audioCtx.currentTime);
    }
    activeSfxEls.forEach((a) => {
      try {
        a.volume = Math.max(0, Math.min(1, (a._baseVol || 0.88) * sfxMult));
      } catch (_) {}
    });

    const bgmTarget = effectiveBgmVolume();
    const el = getBgm();
    if (el) {
      if (bgmFadeTimer) {
        clearInterval(bgmFadeTimer);
        bgmFadeTimer = null;
      }
      const inBgmSession =
        state &&
        (state.phase === "intro" ||
          state.phase === "readyset" ||
          state.phase === "playing" ||
          state.phase === "paused");
      if (bgmTarget <= 0.001) {
        el.volume = 0;
        if (!el.paused) el.pause();
      } else {
        el.volume = bgmTarget;
        if (inBgmSession && el.paused) {
          el.play().catch(() => {});
        }
      }
    }
  }

  function playTone(freq, type, dur, vol = 0.12, slideTo = null, delay = 0) {
    if (!audioCtx || effectiveSfxMultiplier() <= 0.001) return;
    const t0 = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(sfxMasterGain || audioCtx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function playNoise(dur, vol = 0.12, filterFreq = 1000) {
    if (!audioCtx || effectiveSfxMultiplier() <= 0.001) return;
    const len = Math.floor(audioCtx.sampleRate * dur);
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    const filter = audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = filterFreq;
    const gain = audioCtx.createGain();
    const t0 = audioCtx.currentTime;
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(sfxMasterGain || audioCtx.destination);
    src.start(t0);
  }

  const SFX = {
    hexClick() {
      ensureAudio();
      playTone(620, "sine", 0.07, 0.1, 880, 0);
      playTone(1240, "triangle", 0.09, 0.06, null, 0.02);
    },
    daveTalk() {
      ensureAudio();
      [250, 340, 290, 410].forEach((n, i) => {
        const f = n * (0.92 + Math.random() * 0.18);
        playTone(f, "triangle", 0.08, 0.09, f * 1.15, i * 0.07);
      });
    },
    readyTick(high) {
      ensureAudio();
      playTone(high ? 587.3 : 392.0, "triangle", high ? 0.32 : 0.18, 0.15);
      if (high) playTone(880.0, "sine", 0.35, 0.1, null, 0.03);
    },
    collectTrophy() {
      ensureAudio();
      playTone(659.2, "sine", 0.13, 0.14, null, 0);
      playTone(987.8, "sine", 0.22, 0.15, null, 0.055);
    },
    spawnSunCup() {
      ensureAudio();
      playTone(523.25, "sine", 0.12, 0.09, 783.99, 0);
    },
    plant() {
      ensureAudio();
      playNoise(0.09, 0.14, 520);
      playTone(170, "sine", 0.1, 0.18, 95, 0);
    },
    shootBaby() {
      ensureAudio();
      playTone(460, "sine", 0.11, 0.09, 640, 0);
    },
    smokeShroud() {
      ensureAudio();
      playNoise(0.24, 0.13, 820);
    },
    stealthSlash() {
      ensureAudio();
      playNoise(0.13, 0.18, 2600);
      playTone(1180, "sawtooth", 0.15, 0.12, 360, 0);
    },
    mordeSmash() {
      ensureAudio();
      playNoise(0.18, 0.24, 680);
      playTone(135, "sawtooth", 0.26, 0.22, 42, 0);
      playTone(320, "triangle", 0.12, 0.12, 110, 0.01);
    },
    stanceSwitch(toBoxer) {
      ensureAudio();
      if (toBoxer) {
        playTone(440, "triangle", 0.09, 0.14, 660, 0);
        playTone(880, "sine", 0.14, 0.12, 1174, 0.05);
      } else {
        playTone(520, "triangle", 0.1, 0.15, 310, 0);
        playTone(260, "sine", 0.16, 0.16, 196, 0.05);
      }
    },
    armorClang() {
      ensureAudio();
      playTone(940, "triangle", 0.11, 0.11, 620, 0);
      playTone(1420, "sine", 0.08, 0.07, 1100, 0.01);
      playNoise(0.05, 0.08, 2200);
    },
    boxPunch(heavy) {
      ensureAudio();
      playNoise(heavy ? 0.13 : 0.075, heavy ? 0.22 : 0.14, heavy ? 950 : 1450);
      playTone(heavy ? 185 : 250, "sawtooth", heavy ? 0.18 : 0.09, heavy ? 0.2 : 0.13, heavy ? 58 : 105, 0);
    },
    splat(heavy) {
      ensureAudio();
      playNoise(heavy ? 0.12 : 0.065, heavy ? 0.18 : 0.11, heavy ? 1400 : 900);
      playTone(heavy ? 210 : 165, "triangle", 0.08, 0.12, 85, 0);
    },
    limbPop() {
      ensureAudio();
      playTone(240, "sine", 0.09, 0.14, 110, 0);
    },
    chomp() {
      ensureAudio();
      playNoise(0.075, 0.12, 580);
      playTone(130, "square", 0.06, 0.06, 85, 0);
    },
    hugeWave() {
      ensureAudio();
      playTone(196, "sawtooth", 0.5, 0.14, 174.6, 0);
      playTone(146.8, "sawtooth", 0.7, 0.16, 130.8, 0.52);
    },
    win() {
      ensureAudio();
      [523.2, 659.2, 784.0, 1046.5].forEach((f, i) => playTone(f, "triangle", 0.3, 0.16, null, i * 0.12));
    },
    lose() {
      ensureAudio();
      [293.6, 277.2, 261.6, 220.0].forEach((f, i) => playTone(f, "sawtooth", 0.36, 0.14, f * 0.9, i * 0.26));
    }
  };

  // Hextech HUD Hitboxes
  function getSeedSlotRect(slotIndex) {
    return { x: 138 + slotIndex * 83, y: 17, w: 76, h: 98 };
  }
  const UI_SHOVEL = { x: 576, y: 18, w: 78, h: 82 };
  const UI_MENU_BTN = { x: 1228, y: 14, w: 128, h: 42 };
  const TROPHY_WELL_CENTER = { x: 76, y: 54 };

  let state = {
    levelId: "1-3", // Default to new Level 1-3 selected!
    phase: "title", // title | intro | readyset | playing | paused | won | lost
    introIdx: 0,
    readyTimer: 0,
    readyStep: 0,
    time: 0,
    trophies: 125,
    selectedTool: null, // 'uzi' | 'bin' | 'knight' | 'shovel' | null
    cardCooldowns: { uzi: 0, bin: 0, knight: 0 },
    skyDropTimer: 3.5,
    hoverCell: null,
    mouseX: 0,
    mouseY: 0,
    shakeTime: 0,
    shakeMag: 0,

    plants: [],
    zombies: [],
    projectiles: [],
    punchWaves: [],   // Visual boxing fist shockwaves for Bin!
    fallingTrophies: [],
    mowers: [],
    eClawEffects: [],
    gibLimbs: [],
    particles: [],
    victoryCup: null,

    waveElapsed: 0,
    spawnedIndex: 0,
    firstZombieSpawned: false,
    hugeWaveBannerTimer: 0
  };

  function currentLevel() {
    return LEVELS[state.levelId] || LEVELS["1-2"];
  }

  // Level Selector Pills on Start Screen
  document.querySelectorAll(".lvl-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      SFX.hexClick();
      const lid = btn.getAttribute("data-level");
      if (LEVELS[lid]) {
        state.levelId = lid;
        document.querySelectorAll(".lvl-pill").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
      }
    });
  });

  function syncLevelPills() {
    document.querySelectorAll(".lvl-pill").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-level") === state.levelId);
    });
  }

  function triggerDaveWobble() {
    daveActor.classList.remove("animate-once");
    void daveActor.offsetWidth;
    daveActor.classList.add("animate-once");
    SFX.daveTalk();
  }

  function initLevelState() {
    const lvl = currentLevel();
    state.time = 0;
    state.trophies = lvl.startTrophies;
    state.selectedTool = null;
    state.cardCooldowns = { uzi: 0, bin: 0, knight: 0 };
    state.skyDropTimer = 3.2;
    state.shakeTime = 0;
    state.plants = [];
    state.zombies = [];
    state.projectiles = [];
    state.punchWaves = [];
    state.fallingTrophies = [];
    state.eClawEffects = [];
    state.gibLimbs = [];
    state.particles = [];
    state.victoryCup = null;
    state.waveElapsed = 0;
    state.spawnedIndex = 0;
    state.firstZombieSpawned = false;
    state.hugeWaveBannerTimer = 0;

    state.mowers = lvl.activeRows.map((row) => {
      const cell0 = getCellRect(row, 0);
      return {
        row,
        x: cell0.x - 56,
        footY: cell0.footY + 4,
        state: "idle",
        vx: 0,
        animTime: 0,
        smokeTimer: Math.random() * 0.4
      };
    });
  }

  function startIntro() {
    SFX.hexClick();
    const lvl = currentLevel();
    startOverlay.classList.remove("active");
    endOverlay.classList.remove("active");
    menuOverlay.classList.remove("active");
    initLevelState();
    playBgm(true);
    state.phase = "intro";
    state.introIdx = 0;
    dialogStageTag.textContent = `STAGE ${lvl.id}`;
    daveLayer.classList.remove("hidden");
    daveText.textContent = lvl.daveLines[0];
    triggerDaveWobble();
  }

  function beginReadySetPlant() {
    daveLayer.classList.add("hidden");
    playBgm(false);
    state.phase = "readyset";
    state.readyTimer = 0;
    state.readyStep = 0;
    SFX.readyTick(false);
  }

  function returnToTitle() {
    SFX.hexClick();
    pauseBgm();
    menuOverlay.classList.remove("active");
    endOverlay.classList.remove("active");
    daveLayer.classList.add("hidden");
    syncLevelPills();
    state.phase = "title";
    startOverlay.classList.add("active");
  }

  daveLayer.addEventListener("click", () => {
    if (state.phase !== "intro") return;
    const lines = currentLevel().daveLines;
    state.introIdx++;
    if (state.introIdx < lines.length) {
      daveText.textContent = lines[state.introIdx];
      triggerDaveWobble();
    } else {
      SFX.daveTalk();
      beginReadySetPlant();
    }
  });

  // ==================== 页面海克斯混音器 & 暂停菜单音量条绑定 ====================
  const hudAudioWidget = document.getElementById("hud-audio-widget");
  const btnQuickMute = document.getElementById("btn-quick-mute");
  const btnAudioExpand = document.getElementById("btn-audio-expand");
  const btnMuteAllText = document.getElementById("btn-mute-all-text");
  const hudVolReadout = document.getElementById("hud-vol-readout");

  const sliderBgmHud = document.getElementById("slider-bgm-hud");
  const sliderSfxHud = document.getElementById("slider-sfx-hud");
  const sliderBgmPause = document.getElementById("slider-bgm-pause");
  const sliderSfxPause = document.getElementById("slider-sfx-pause");

  const valBgmHud = document.getElementById("val-bgm-hud");
  const valSfxHud = document.getElementById("val-sfx-hud");
  const valBgmPause = document.getElementById("val-bgm-pause");
  const valSfxPause = document.getElementById("val-sfx-pause");

  const btnBgmMute = document.getElementById("btn-bgm-mute");
  const btnSfxMute = document.getElementById("btn-sfx-mute");
  const btnBgmMutePause = document.getElementById("btn-bgm-mute-pause");
  const btnSfxMutePause = document.getElementById("btn-sfx-mute-pause");

  function syncAudioUI() {
    const bgmIsOff = audioCfg.allMuted || audioCfg.bgmMuted || audioCfg.bgmVol <= 0;
    const sfxIsOff = audioCfg.allMuted || audioCfg.sfxMuted || audioCfg.sfxVol <= 0;
    const totallySilent = bgmIsOff && sfxIsOff;

    const dispBgm = bgmIsOff ? 0 : audioCfg.bgmVol;
    const dispSfx = sfxIsOff ? 0 : audioCfg.sfxVol;

    [sliderBgmHud, sliderBgmPause].forEach((el) => {
      if (!el) return;
      el.value = String(audioCfg.bgmVol);
      el.style.setProperty("--fill", `${dispBgm}%`);
    });
    [sliderSfxHud, sliderSfxPause].forEach((el) => {
      if (!el) return;
      el.value = String(audioCfg.sfxVol);
      el.style.setProperty("--fill", `${dispSfx}%`);
    });

    [valBgmHud, valBgmPause].forEach((el) => {
      if (!el) return;
      el.textContent = bgmIsOff ? "静音" : `${audioCfg.bgmVol}%`;
      el.classList.toggle("muted", bgmIsOff);
    });
    [valSfxHud, valSfxPause].forEach((el) => {
      if (!el) return;
      el.textContent = sfxIsOff ? "静音" : `${audioCfg.sfxVol}%`;
      el.classList.toggle("muted", sfxIsOff);
    });

    [btnBgmMute, btnBgmMutePause].forEach((el) => {
      if (el) el.classList.toggle("channel-muted", bgmIsOff);
    });
    [btnSfxMute, btnSfxMutePause].forEach((el) => {
      if (el) el.classList.toggle("channel-muted", sfxIsOff);
    });

    if (hudAudioWidget) {
      hudAudioWidget.classList.toggle("is-muted", totallySilent);
      const avgVol = Math.round((dispBgm + dispSfx) * 0.5);
      hudAudioWidget.classList.toggle("low-vol", !totallySilent && avgVol < 45);
      if (hudVolReadout) {
        hudVolReadout.textContent = totallySilent ? "静音" : `${avgVol}%`;
      }
    }
    if (btnMuteAllText) {
      btnMuteAllText.textContent = totallySilent ? "恢复声音" : "全部静音";
      btnMuteAllText.classList.toggle("active", totallySilent);
    }
  }

  function toggleAllMute() {
    ensureAudio();
    const currentlySilent =
      audioCfg.allMuted ||
      ((audioCfg.bgmMuted || audioCfg.bgmVol <= 0) && (audioCfg.sfxMuted || audioCfg.sfxVol <= 0));
    if (currentlySilent) {
      audioCfg.allMuted = false;
      if (audioCfg.bgmMuted && audioCfg.sfxMuted) {
        audioCfg.bgmMuted = false;
        audioCfg.sfxMuted = false;
      }
      if (audioCfg.bgmVol <= 0 && audioCfg.sfxVol <= 0) {
        audioCfg.bgmVol = 65;
        audioCfg.sfxVol = 80;
      }
    } else {
      audioCfg.allMuted = true;
    }
    saveAudioCfg();
    applyLiveAudioVolumes();
    syncAudioUI();
    if (!audioCfg.allMuted) SFX.hexClick();
  }

  function handleBgmSliderInput(rawVal) {
    ensureAudio();
    audioCfg.bgmVol = Math.max(0, Math.min(100, Number(rawVal) || 0));
    if (audioCfg.bgmVol > 0) {
      audioCfg.bgmMuted = false;
      audioCfg.allMuted = false;
    }
    saveAudioCfg();
    applyLiveAudioVolumes();
    syncAudioUI();
  }

  function handleSfxSliderInput(rawVal) {
    ensureAudio();
    audioCfg.sfxVol = Math.max(0, Math.min(100, Number(rawVal) || 0));
    if (audioCfg.sfxVol > 0) {
      audioCfg.sfxMuted = false;
      audioCfg.allMuted = false;
    }
    saveAudioCfg();
    applyLiveAudioVolumes();
    syncAudioUI();
  }

  function toggleBgmChannelMute() {
    ensureAudio();
    if (audioCfg.allMuted) {
      audioCfg.allMuted = false;
      audioCfg.bgmMuted = false;
      if (audioCfg.bgmVol <= 0) audioCfg.bgmVol = 65;
    } else if (audioCfg.bgmMuted || audioCfg.bgmVol <= 0) {
      audioCfg.bgmMuted = false;
      if (audioCfg.bgmVol <= 0) audioCfg.bgmVol = 65;
    } else {
      audioCfg.bgmMuted = true;
    }
    saveAudioCfg();
    applyLiveAudioVolumes();
    syncAudioUI();
    SFX.hexClick();
  }

  function toggleSfxChannelMute() {
    ensureAudio();
    if (audioCfg.allMuted) {
      audioCfg.allMuted = false;
      audioCfg.sfxMuted = false;
      if (audioCfg.sfxVol <= 0) audioCfg.sfxVol = 80;
    } else if (audioCfg.sfxMuted || audioCfg.sfxVol <= 0) {
      audioCfg.sfxMuted = false;
      if (audioCfg.sfxVol <= 0) audioCfg.sfxVol = 80;
    } else {
      audioCfg.sfxMuted = true;
    }
    saveAudioCfg();
    applyLiveAudioVolumes();
    syncAudioUI();
    if (!audioCfg.sfxMuted) SFX.hexClick();
  }

  if (hudAudioWidget) {
    let audioPinned = false;
    let hoverCloseTimer = null;

    ["mousedown", "click", "dblclick"].forEach((evName) => {
      hudAudioWidget.addEventListener(evName, (e) => e.stopPropagation());
    });

    hudAudioWidget.addEventListener("mouseenter", () => {
      if (hoverCloseTimer) clearTimeout(hoverCloseTimer);
      hudAudioWidget.classList.add("open");
    });

    hudAudioWidget.addEventListener("mouseleave", () => {
      if (audioPinned) return;
      hoverCloseTimer = setTimeout(() => {
        if (!audioPinned) hudAudioWidget.classList.remove("open");
      }, 240);
    });

    if (btnAudioExpand) {
      btnAudioExpand.addEventListener("click", () => {
        SFX.hexClick();
        const isOpen = hudAudioWidget.classList.contains("open");
        if (isOpen && audioPinned) {
          audioPinned = false;
          hudAudioWidget.classList.remove("open");
        } else {
          audioPinned = true;
          hudAudioWidget.classList.add("open");
        }
      });
    }

    document.addEventListener("mousedown", (e) => {
      if (hudAudioWidget && !hudAudioWidget.contains(e.target)) {
        audioPinned = false;
        hudAudioWidget.classList.remove("open");
      }
    });

    // 鼠标滚轮悬停快速调节音量（悬停在具体滑块行时单调该通道，悬停在顶部按钮时同步微调）
    hudAudioWidget.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        e.stopPropagation();
        const step = e.deltaY < 0 ? 5 : -5;
        if (sliderBgmHud && (e.target === sliderBgmHud || (btnBgmMute && btnBgmMute.parentElement.parentElement.contains(e.target)))) {
          handleBgmSliderInput(audioCfg.bgmVol + step);
        } else if (sliderSfxHud && (e.target === sliderSfxHud || (btnSfxMute && btnSfxMute.parentElement.parentElement.contains(e.target)))) {
          handleSfxSliderInput(audioCfg.sfxVol + step);
        } else {
          audioCfg.allMuted = false;
          handleBgmSliderInput(audioCfg.bgmVol + step);
          handleSfxSliderInput(audioCfg.sfxVol + step);
        }
      },
      { passive: false }
    );
  }

  if (btnQuickMute) btnQuickMute.addEventListener("click", toggleAllMute);
  if (btnMuteAllText) btnMuteAllText.addEventListener("click", toggleAllMute);
  if (btnBgmMute) btnBgmMute.addEventListener("click", toggleBgmChannelMute);
  if (btnBgmMutePause) btnBgmMutePause.addEventListener("click", toggleBgmChannelMute);
  if (btnSfxMute) btnSfxMute.addEventListener("click", toggleSfxChannelMute);
  if (btnSfxMutePause) btnSfxMutePause.addEventListener("click", toggleSfxChannelMute);

  [sliderBgmHud, sliderBgmPause].forEach((el) => {
    if (!el) return;
    el.addEventListener("input", () => handleBgmSliderInput(el.value));
  });
  [sliderSfxHud, sliderSfxPause].forEach((el) => {
    if (!el) return;
    el.addEventListener("input", () => handleSfxSliderInput(el.value));
    el.addEventListener("change", () => SFX.hexClick());
  });

  syncAudioUI();

  document.getElementById("btn-start-game").addEventListener("click", startIntro);
  document.getElementById("btn-resume").addEventListener("click", () => {
    SFX.hexClick();
    if (state.phase === "paused") {
      menuOverlay.classList.remove("active");
      state.phase = "playing";
      applyLiveAudioVolumes();
    }
  });
  const btnFs = document.getElementById("btn-fullscreen");
  if (btnFs) {
    btnFs.addEventListener("click", () => {
      SFX.hexClick();
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    });
  }
  document.getElementById("btn-restart").addEventListener("click", () => {
    SFX.hexClick();
    menuOverlay.classList.remove("active");
    endOverlay.classList.remove("active");
    initLevelState();
    beginReadySetPlant();
  });
  document.getElementById("btn-back-title").addEventListener("click", returnToTitle);
  document.getElementById("btn-end-title").addEventListener("click", returnToTitle);
  document.getElementById("btn-play-again").addEventListener("click", () => {
    SFX.hexClick();
    endOverlay.classList.remove("active");
    initLevelState();
    beginReadySetPlant();
  });
  btnNextLevel.addEventListener("click", () => {
    const nxt = currentLevel().nextId;
    if (nxt && LEVELS[nxt]) {
      state.levelId = nxt;
      syncLevelPills();
      startIntro();
    }
  });

  // Particle & Gib Spawners
  function spawnSmokeCloud(x, y, count = 14, tintColor = null) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 25 + Math.random() * 85;
      state.particles.push({
        kind: "smoke",
        x: x + (Math.random() * 28 - 14),
        y: y + (Math.random() * 24 - 12),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 18,
        r: 14 + Math.random() * 16,
        color: tintColor && i % 2 === 0 ? tintColor : "rgba(225, 234, 238, 0.82)",
        life: 0.42 + Math.random() * 0.25,
        maxLife: 0.65
      });
    }
  }

  function spawnSplat(x, y, color, count = 8, size = 4.5) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 110;
      state.particles.push({
        kind: "dot",
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        gravity: 360,
        r: size * (0.6 + Math.random() * 0.65),
        color,
        life: 0.28 + Math.random() * 0.16,
        maxLife: 0.44
      });
    }
  }

  function spawnShockwaveRing(x, y, color = "rgba(16, 235, 160, 0.85)") {
    state.particles.push({
      kind: "ring",
      x,
      y,
      vx: 0,
      vy: 0,
      r: 10,
      maxR: 62,
      color,
      life: 0.32,
      maxLife: 0.32
    });
  }

  function spawnGib(imgKey, x, y, groundY, isHead, customScale = 0.6) {
    SFX.limbPop();
    state.gibLimbs.push({
      imgKey,
      x,
      y,
      groundY,
      gibScale: customScale,
      vx: (isHead ? 42 : -30) + (Math.random() * 24 - 12),
      vy: isHead ? -185 : -115,
      rot: 0,
      vrot: (isHead ? 6.2 : -5.2) + (Math.random() * 2 - 1),
      bounces: 0,
      maxBounces: isHead ? 2 : 1,
      life: 1.5,
      maxLife: 1.5
    });
  }

  function spawnSkyTrophy() {
    const rows = currentLevel().activeRows;
    const r = rows[Math.floor(Math.random() * rows.length)];
    const col = 1 + Math.floor(Math.random() * 7);
    const cell = getCellRect(r, col);
    state.fallingTrophies.push({
      x: cell.cx + (Math.random() * 36 - 18),
      y: 120,
      targetY: cell.footY - 10,
      vx: 0,
      vy: 64,
      gravity: 0,
      value: 25,
      collected: false,
      life: 12.0,
      phase: Math.random() * Math.PI * 2
    });
  }

  // Spawn trophy produced by Uzi (launched right from his hoisted Championship Cup!)
  function spawnUziTrophy(plant) {
    SFX.spawnSunCup();
    spawnSplat(plant.x, plant.footY - 124, "#ffd54f", 12, 4.2);
    spawnShockwaveRing(plant.x, plant.footY - 122, "rgba(255, 215, 64, 0.92)");
    const offsetSide = (Math.random() < 0.5 ? -1 : 1) * (20 + Math.random() * 14);
    state.fallingTrophies.push({
      x: plant.x,
      y: plant.footY - 122,
      targetY: plant.footY + 2,
      vx: offsetSide * 2.1,
      vy: -155,
      gravity: 540,
      value: 25,
      collected: false,
      life: 13.0,
      phase: Math.random() * Math.PI * 2
    });
  }

  function spawnZombie(type, row) {
    const cellEnd = getCellRect(row, COLS - 1);
    const isFlag = type === "flag";
    const isMorde = type === "morde";
    state.firstZombieSpawned = true;
    const rateJitter = 0.93 + Math.random() * 0.14;

    // Stats: Normal = 200 HP, IG Flag = 220 HP, TheShy Mordekaiser = 600 HP (3x Normal Zombie!)
    const hp = isMorde ? 600 : isFlag ? 220 : 200;

    state.zombies.push({
      type,
      row,
      x: cellEnd.x + cellEnd.w + 35 + Math.random() * 20,
      footY: cellEnd.footY + (Math.random() * 6 - 3),
      hp,
      maxHp: hp,
      cycleRate: (isMorde ? 1.48 : isFlag ? 1.62 : 1.50) * rateJitter,
      strideScale: isMorde ? 0.85 : isFlag ? 0.62 : 0.48,
      leanBias: (Math.random() - 0.5) * 2.5,
      uPhase: Math.random() * Math.PI * 2,
      walkPhase: 0,
      biteBlend: 0,
      chompPhase: 0,
      biteTimer: isMorde ? 0.38 : 0.25,
      smashCycle: 0,
      smashDealtInCycle: false,
      isBiting: false,

      // Mordekaiser E Skill ("断魂一扼" Non-Damaging Pull!)
      eCooldown: 0,
      eState: "none", // 'none' | 'windup' | 'pull'
      eTimer: 0,
      eTargetPlant: null,
      ePullStartX: 0,
      ePullDestX: 0,

      hitFlash: 0,
      lostArm: false,
      headless: false,
      headlessTimer: 0,
      knockedOut: false,
      vx: 0,
      vy: 0,
      rot: 0
    });
  }

  function triggerSionMower(mower) {
    if (mower.state !== "idle") return;
    mower.state = "charging";
    mower.vx = 520;
    mower.animTime = 0;
    playBundledAudio("sion_ult", 0.9);
    state.shakeMag = 7;
    state.shakeTime = 0.45;
  }

  function getCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height
    };
  }

  function inRect(x, y, r) {
    return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  }

  function toggleBinStance(p) {
    if (p.kind !== "bin" || p.flipTimer > 0) return;
    const nextStance = p.stance === "armor" ? "boxer" : "armor";
    p.pendingStance = nextStance;
    p.flipTimer = 0.22;
    p.flipTotal = 0.22;
    p.punchStep = 0;
    p.punchAnim = 0;
    p.comboRestTimer = 0.15;
    SFX.stanceSwitch(nextStance === "boxer");
    spawnShockwaveRing(
      p.x,
      p.footY - 4,
      nextStance === "armor" ? "rgba(255, 213, 79, 0.9)" : "rgba(10, 200, 185, 0.9)"
    );
  }

  canvas.addEventListener("mousemove", (e) => {
    const { x, y } = getCanvasPos(e);
    state.mouseX = x;
    state.mouseY = y;
    state.hoverCell = screenToCell(x, y);

    // Interactive pointer cursor when hovering a clickable trophy or planted Bin
    let pointer = false;
    if (state.phase === "playing") {
      if (
        state.fallingTrophies.some((tr) => !tr.collected && Math.hypot(x - tr.x, y - (tr.y - 24)) < 52)
      ) {
        pointer = true;
      } else if (!state.selectedTool && state.hoverCell) {
        const hp = state.plants.find(
          (p) => p.row === state.hoverCell.row && p.col === state.hoverCell.col && p.kind === "bin"
        );
        if (hp) pointer = true;
      }
    }
    canvas.style.cursor = pointer ? "pointer" : "default";
  });

  canvas.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    state.selectedTool = null;
  });

  canvas.addEventListener("mousedown", (e) => {
    if (e.button === 2) {
      state.selectedTool = null;
      return;
    }
    ensureAudio();
    const { x, y } = getCanvasPos(e);

    if (inRect(x, y, UI_MENU_BTN) && (state.phase === "playing" || state.phase === "readyset")) {
      SFX.hexClick();
      state.phase = "paused";
      menuOverlay.classList.add("active");
      return;
    }

    if (state.phase !== "playing") return;

    // 1. Victory Trophy pickup
    if (state.victoryCup && !state.victoryCup.claimed) {
      if (Math.hypot(x - state.victoryCup.x, y - (state.victoryCup.y - 28)) < 56) {
        state.victoryCup.claimed = true;
        pauseBgm();
        SFX.win();
        const lvl = currentLevel();
        setTimeout(() => {
          state.phase = "won";
          endModal.classList.remove("defeat");
          endEyebrow.textContent = `VICTORY · STAGE ${lvl.id} CLEAR`;
          endTitle.textContent = `关卡 ${lvl.id} 完成`;
          endDesc.textContent = lvl.nextId === "1-2"
            ? "成功击退姜丝先锋！下一关将开放三路草坪，Uzi 与 TheShy 铁男即将登场！"
            : lvl.nextId === "1-3"
              ? "三路防线大捷！下一关将五路草坪全开，双形态【钢背兽 Bin】即将参战！"
              : "成功击溃五路铁男与姜丝大军，完美捍卫了全球总决赛奖杯！";
          if (lvl.nextId) {
            btnNextLevel.classList.remove("hidden");
            btnNextLevel.querySelector(".btn-text").textContent = `前往下一关 (${lvl.nextId})`;
          } else {
            btnNextLevel.classList.add("hidden");
          }
          endOverlay.classList.add("active");
        }, 700);
        return;
      }
    }

    // 2. Collect falling/Uzi-produced Summoner's Cup (generous halo hitbox!)
    for (let i = state.fallingTrophies.length - 1; i >= 0; i--) {
      const tr = state.fallingTrophies[i];
      if (!tr.collected && Math.hypot(x - tr.x, y - (tr.y - 24)) < 54) {
        tr.collected = true;
        SFX.collectTrophy();
        return;
      }
    }

    // 3. Seed Deck Cards
    const deck = currentLevel().deck;
    for (let s = 0; s < deck.length; s++) {
      const heroId = deck[s];
      const def = HERO_DEFS[heroId];
      const rect = getSeedSlotRect(s);
      if (inRect(x, y, rect)) {
        if ((state.cardCooldowns[heroId] || 0) <= 0 && state.trophies >= def.cost) {
          state.selectedTool = state.selectedTool === heroId ? null : heroId;
          SFX.hexClick();
        }
        return;
      }
    }

    // 4. Shovel Holder
    if (inRect(x, y, UI_SHOVEL)) {
      state.selectedTool = state.selectedTool === "shovel" ? null : "shovel";
      SFX.hexClick();
      return;
    }

    // 5. Lawn Grid Placement / Shovel
    const cellPos = screenToCell(x, y);
    if (cellPos) {
      const { row, col } = cellPos;
      const lvl = currentLevel();
      if (!lvl.activeRows.includes(row)) return;

      const existingIdx = state.plants.findIndex((p) => p.row === row && p.col === col);

      if (state.selectedTool === "shovel") {
        if (existingIdx !== -1) {
          const p = state.plants[existingIdx];
          state.plants.splice(existingIdx, 1);
          spawnSplat(p.x, p.footY - 20, "#8bc34a", 10, 4);
          SFX.plant();
        }
        state.selectedTool = null;
        return;
      }

      if (!state.selectedTool && existingIdx !== -1) {
        const clickedPlant = state.plants[existingIdx];
        if (clickedPlant.kind === "bin") {
          toggleBinStance(clickedPlant);
          return;
        }
      }

      const heroDef = HERO_DEFS[state.selectedTool];
      if (
        heroDef &&
        existingIdx === -1 &&
        state.trophies >= heroDef.cost &&
        (state.cardCooldowns[heroDef.id] || 0) <= 0
      ) {
        const cell = getCellRect(row, col);
        state.plants.push({
          kind: heroDef.id,
          row,
          col,
          x: cell.cx,
          footY: cell.footY,
          hp: 300,
          maxHp: 300,
          // knight combat fields
          shootTimer: 0.7,
          shootInterval: 1.45,
          shotsInCycle: 0,
          stealthed: false,
          attackAnim: 0,
          stealthStrikeAnim: 0,
          // Uzi Sunflower fields
          sunTimer: 6.5 + Math.random() * 2.0,
          sunInterval: 24.0,
          sunProducePop: 0,
          // Bin (钢背兽) Dual-Stance fields: starts in 钢背形态 ('armor'), click to toggle 'boxer'!
          stance: "armor",
          pendingStance: null,
          flipTimer: 0,
          flipTotal: 0.22,
          armorBlockFlash: 0,
          punchStep: 0,       // 0=idle/buffer, 1=Jab, 2=Cross, 3=Heavy Haymaker
          punchStepTimer: 0,
          punchStepDur: 0.15,
          comboRestTimer: 0,  // ~0.85s buffer after 3 punches!
          // Pull status
          beingPulled: false,
          swayPhase: Math.random() * Math.PI * 2
        });
        state.trophies -= heroDef.cost;
        state.cardCooldowns[heroDef.id] = heroDef.cdMax;
        state.selectedTool = null;
        SFX.plant();
        spawnSplat(cell.cx, cell.footY - 6, "#7cb342", 10, 4);
      }
    } else {
      state.selectedTool = null;
    }
  });

  // Shared zombie damage & limb/head gib handler (used by projectiles AND Bin's 3-punch boxing combo!)
  function damageZombie(hitZ, dmg, hitX, hitY, isHeavy, colorSplat, knockbackPx = 0) {
    const wasAboveHalf = hitZ.hp > hitZ.maxHp * 0.5;
    hitZ.hp -= dmg;
    hitZ.hitFlash = 0.09;
    if (knockbackPx > 0) {
      hitZ.x = Math.min(1335, hitZ.x + knockbackPx);
    }

    spawnSplat(hitX, hitY, colorSplat, isHeavy ? 14 : 7, isHeavy ? 5.5 : 4);

    if (wasAboveHalf && hitZ.hp <= hitZ.maxHp * 0.5 && hitZ.hp > 0 && !hitZ.lostArm && hitZ.type !== "morde") {
      hitZ.lostArm = true;
      const isFl = hitZ.type === "flag";
      spawnGib(
        isFl ? "ig_part_glow_arm" : "zb_arm_front",
        hitZ.x - 6,
        hitZ.footY - 62,
        hitZ.footY,
        false,
        isFl ? 0.62 : 0.48
      );
    }

    if (hitZ.hp <= 0 && !hitZ.headless) {
      if (hitZ.eTargetPlant) {
        hitZ.eTargetPlant.beingPulled = false;
        hitZ.eTargetPlant = null;
      }
      hitZ.eState = "none";
      hitZ.headless = true;
      hitZ.headlessTimer = 0.74;
      spawnGib(
        hitZ.type === "morde" ? "mk_helmet_head" : "zombie_head",
        hitZ.x - 10,
        hitZ.footY - (hitZ.type === "morde" ? 124 : 96),
        hitZ.footY,
        true,
        hitZ.type === "morde" ? 0.92 : 0.78
      );
      if (hitZ.type === "morde") {
        spawnSmokeCloud(hitZ.x, hitZ.footY - 70, 14, "rgba(24, 230, 155, 0.65)");
      }
      maybeSpawnVictoryCup(hitZ.x, hitZ.footY);
    }
  }

  // Shared plant damage handler:
  // - Bin 钢背形态 ('armor'): Wall-nut-tier defense (92% reduction -> ~3750 effective HP, maxHp stays 300)
  // - Bin 健身形态 ('boxer'): 2x normal plant defense (50% reduction -> 600 effective HP, maxHp stays 300)
  // - Normal plants: 1x standard defense (300 HP)
  function applyDamageToPlant(plant, rawDamage, isMordeSmash = false) {
    if (plant.kind === "bin" && plant.stance === "armor") {
      // Max HP remains 300 unchanged; damage taken reduced by 92% (~3750 effective Wall-nut durability!)
      plant.hp -= rawDamage * 0.08;
      plant.armorBlockFlash = 0.22;
      SFX.armorClang();
      spawnSplat(plant.x + 14, plant.footY - 66, "#ffe082", isMordeSmash ? 10 : 5, 3.6);
      if (isMordeSmash) {
        spawnShockwaveRing(plant.x + 6, plant.footY - 4, "rgba(255, 213, 79, 0.88)");
      }
    } else if (plant.kind === "bin" && plant.stance === "boxer") {
      // 健身形态: 2x normal plant defense (50% damage taken, maxHp remains 300 -> 600 effective HP)
      plant.hp -= rawDamage * 0.5;
      if (isMordeSmash) {
        SFX.mordeSmash();
        state.shakeMag = Math.max(state.shakeMag, 3.2);
        state.shakeTime = Math.max(state.shakeTime, 0.13);
        spawnSplat(plant.x + 6, plant.footY - 38, "#1de9b6", 10, 4.4);
        spawnShockwaveRing(plant.x + 4, plant.footY - 2);
      } else {
        SFX.chomp();
        spawnSplat(plant.x + 12, plant.footY - 44, "#80deea", 4, 3);
      }
    } else {
      plant.hp -= rawDamage;
      if (isMordeSmash) {
        SFX.mordeSmash();
        state.shakeMag = Math.max(state.shakeMag, 3.5);
        state.shakeTime = Math.max(state.shakeTime, 0.14);
        spawnSplat(plant.x + 6, plant.footY - 34, "#1de9b6", 12, 4.8);
        spawnShockwaveRing(plant.x + 4, plant.footY - 2);
      } else {
        SFX.chomp();
        spawnSplat(plant.x + 12, plant.footY - 40, "#9ccc65", 4, 3);
      }
    }
  }

  // ==================== UPDATE ====================
  function update(dt) {
    state.time += dt;
    if (state.shakeTime > 0) state.shakeTime = Math.max(0, state.shakeTime - dt);

    if (state.phase === "readyset") {
      const prevStep = state.readyStep;
      state.readyTimer += dt;
      if (state.readyTimer < 0.55) state.readyStep = 0;
      else if (state.readyTimer < 1.1) state.readyStep = 1;
      else if (state.readyTimer < 1.7) state.readyStep = 2;
      else {
        state.phase = "playing";
        return;
      }
      if (state.readyStep !== prevStep) {
        SFX.readyTick(state.readyStep === 2);
      }
      return;
    }

    if (state.phase !== "playing") return;

    const lvl = currentLevel();
    const waves = lvl.waves;

    Object.keys(state.cardCooldowns).forEach((k) => {
      if (state.cardCooldowns[k] > 0) {
        state.cardCooldowns[k] = Math.max(0, state.cardCooldowns[k] - dt);
      }
    });
    if (state.hugeWaveBannerTimer > 0) {
      state.hugeWaveBannerTimer = Math.max(0, state.hugeWaveBannerTimer - dt);
    }

    // Sky Summoner's Cup drops (authentic PvZ daytime sky sun interval)
    state.skyDropTimer -= dt;
    if (state.skyDropTimer <= 0) {
      spawnSkyTrophy();
      state.skyDropTimer = (lvl.id === "1-1" ? 5.8 : 8.2) + Math.random() * 2.2;
    }

    // Trophies (falling from sky or popped out by Uzi!)
    for (let i = state.fallingTrophies.length - 1; i >= 0; i--) {
      const tr = state.fallingTrophies[i];
      tr.phase += dt * 3.2;
      if (tr.collected) {
        const dx = TROPHY_WELL_CENTER.x - tr.x;
        const dy = TROPHY_WELL_CENTER.y - tr.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 24) {
          state.trophies += tr.value;
          state.fallingTrophies.splice(i, 1);
          continue;
        }
        tr.x += (dx / dist) * 880 * dt;
        tr.y += (dy / dist) * 880 * dt;
      } else {
        if (tr.gravity) {
          tr.x += tr.vx * dt;
          tr.vy += tr.gravity * dt;
          tr.y += tr.vy * dt;
          if (tr.y >= tr.targetY) {
            tr.y = tr.targetY;
            tr.vx = 0;
            tr.vy = 0;
            tr.gravity = 0;
          }
        } else if (tr.y < tr.targetY) {
          tr.y = Math.min(tr.targetY, tr.y + tr.vy * dt);
        } else {
          tr.life -= dt;
          if (tr.life <= 0) state.fallingTrophies.splice(i, 1);
        }
      }
    }

    // Wave Progression
    state.waveElapsed += dt;
    if (
      state.spawnedIndex > 0 &&
      state.spawnedIndex < waves.length &&
      state.zombies.length === 0
    ) {
      const nextT = waves[state.spawnedIndex].t;
      if (nextT - state.waveElapsed > 2.2) {
        state.waveElapsed = nextT - 2.2;
      }
    }

    while (
      state.spawnedIndex < waves.length &&
      state.waveElapsed >= waves[state.spawnedIndex].t
    ) {
      const w = waves[state.spawnedIndex];
      state.spawnedIndex++;
      if (w.isHugeWave) {
        state.hugeWaveBannerTimer = 2.8;
        SFX.hugeWave();
      }
      spawnZombie(w.type, w.row);
    }

    // Update Plants (Uzi, Bin 钢背兽, & knight)
    for (let i = state.plants.length - 1; i >= 0; i--) {
      const p = state.plants[i];
      p.swayPhase += dt * (p.kind === "uzi" ? 4.0 : p.kind === "bin" ? 5.6 : 3.4);
      if (p.attackAnim > 0) p.attackAnim = Math.max(0, p.attackAnim - dt);
      if (p.stealthStrikeAnim > 0) p.stealthStrikeAnim = Math.max(0, p.stealthStrikeAnim - dt);
      if (p.sunProducePop > 0) p.sunProducePop = Math.max(0, p.sunProducePop - dt);
      if (p.armorBlockFlash > 0) p.armorBlockFlash = Math.max(0, p.armorBlockFlash - dt);

      // Smooth 180-degree spin-flip transition when clicking Bin to switch stances!
      if (p.flipTimer > 0) {
        const prevHalf = p.flipTimer > p.flipTotal * 0.5;
        p.flipTimer = Math.max(0, p.flipTimer - dt);
        const nowHalf = p.flipTimer > p.flipTotal * 0.5;
        if (prevHalf && !nowHalf && p.pendingStance) {
          p.stance = p.pendingStance;
          p.pendingStance = null;
        }
      }

      if (p.hp <= 0) {
        spawnSplat(p.x, p.footY - 30, "#66bb6a", 12, 5);
        state.plants.splice(i, 1);
        continue;
      }

      if (p.kind === "uzi") {
        p.sunTimer -= dt;
        // Rising golden energy sparkles during the 2.6s pre-trophy hoist sequence!
        if (p.sunTimer > 0 && p.sunTimer <= 2.6 && Math.random() < dt * (p.sunTimer < 1.75 ? 14 : 7)) {
          state.particles.push({
            kind: "dot",
            x: p.x + (Math.random() * 54 - 27),
            y: p.footY - 16 - Math.random() * 48,
            vx: (Math.random() - 0.5) * 24,
            vy: -65 - Math.random() * 55,
            gravity: -15,
            r: 2.2 + Math.random() * 2.4,
            color: Math.random() < 0.55 ? "#ffe082" : "#ffd54f",
            life: 0.42 + Math.random() * 0.22,
            maxLife: 0.64
          });
        }
        if (p.sunTimer <= 0) {
          p.sunTimer = p.sunInterval;
          p.sunProducePop = 0.58;
          spawnUziTrophy(p);
        }
        continue;
      }

      if (p.kind === "bin") {
        // 钢背兽 Bin: Only attacks in 健身形态 ('boxer')! Rapid 3-punch combo -> 1.05s rest buffer!
        if (p.stance !== "boxer" || p.beingPulled || p.flipTimer > 0) {
          p.punchStep = 0;
          continue;
        }

        if (p.comboRestTimer > 0) {
          p.comboRestTimer = Math.max(0, p.comboRestTimer - dt);
          continue;
        }

        // Find closest zombie ahead in Bonk-Choy 1-tile melee boxing range (~115px ahead)
        let boxTarget = null;
        for (const z of state.zombies) {
          if (z.row === p.row && !z.headless && !z.knockedOut && z.x >= p.x - 22 && z.x - p.x <= 115) {
            if (!boxTarget || z.x < boxTarget.x) boxTarget = z;
          }
        }

        if (p.punchStep === 0) {
          if (boxTarget) {
            // Launch Punch 1: Fast Lead Jab!
            p.punchStep = 1;
            p.punchStepDur = 0.15;
            p.punchStepTimer = p.punchStepDur;
            SFX.boxPunch(false);
            damageZombie(boxTarget, 16, Math.min(boxTarget.x, p.x + 74), p.footY - 66, false, "#4dd0e1", 1);
            state.punchWaves.push({
              x: p.x + 56,
              y: p.footY - 68,
              vx: 270,
              heavy: false,
              color: "#26c6da",
              life: 0.14,
              maxLife: 0.14
            });
          }
        } else {
          p.punchStepTimer -= dt;
          if (p.punchStepTimer <= 0) {
            if (p.punchStep === 1) {
              // Launch Punch 2: Straight Cross!
              p.punchStep = 2;
              p.punchStepDur = 0.16;
              p.punchStepTimer = p.punchStepDur;
              if (boxTarget) {
                SFX.boxPunch(false);
                damageZombie(boxTarget, 16, Math.min(boxTarget.x, p.x + 80), p.footY - 62, false, "#f48fb1", 1.5);
              }
              state.punchWaves.push({
                x: p.x + 62,
                y: p.footY - 62,
                vx: 300,
                heavy: false,
                color: "#f06292",
                life: 0.15,
                maxLife: 0.15
              });
            } else if (p.punchStep === 2) {
              // Launch Punch 3: Heavy Haymaker Finisher!
              p.punchStep = 3;
              p.punchStepDur = 0.23;
              p.punchStepTimer = p.punchStepDur;
              if (boxTarget) {
                SFX.boxPunch(true);
                state.shakeMag = Math.max(state.shakeMag, 2.4);
                state.shakeTime = Math.max(state.shakeTime, 0.10);
                damageZombie(boxTarget, 26, Math.min(boxTarget.x, p.x + 88), p.footY - 66, true, "#ffe082", 4);
              }
              state.punchWaves.push({
                x: p.x + 68,
                y: p.footY - 66,
                vx: 350,
                heavy: true,
                color: "#ffd54f",
                life: 0.20,
                maxLife: 0.20
              });
            } else {
              // Finished 3-Punch Flurry -> Enter 1.05s Guard Breather Buffer!
              p.punchStep = 0;
              p.comboRestTimer = 1.05;
            }
          }
        }
        continue;
      }

      // knight combat logic
      if (p.beingPulled) continue;

      const hasTarget = state.zombies.some(
        (z) => z.row === p.row && !z.headless && !z.knockedOut && z.x > p.x - 10 && z.x < 1345
      );

      p.shootTimer -= dt;
      if (hasTarget && p.shootTimer <= 0 && p.stealthStrikeAnim <= 0) {
        if (p.stealthed) {
          p.stealthed = false;
          p.shotsInCycle = 0;
          p.stealthStrikeAnim = 0.68;
          p.shootTimer = p.shootInterval + 0.35;
          SFX.stealthSlash();
          spawnSmokeCloud(p.x, p.footY - 45, 14, "rgba(132, 255, 255, 0.75)");

          state.projectiles.push({
            kind: "akali_blade",
            row: p.row,
            x: p.x + 48,
            y: p.footY - 58,
            vx: 580,
            damage: PEA_DAMAGE * 3,
            rot: 0
          });
        } else {
          p.attackAnim = 0.34;
          p.shootTimer = p.shootInterval;
          p.shotsInCycle++;
          SFX.shootBaby();

          state.projectiles.push({
            kind: "baby",
            row: p.row,
            x: p.x + 42,
            y: p.footY - 62,
            vx: 360,
            damage: PEA_DAMAGE,
            phase: Math.random() * Math.PI * 2
          });

          if (p.shotsInCycle >= 3) {
            setTimeout(() => {
              if (p.hp > 0 && state.plants.includes(p)) {
                p.stealthed = true;
                SFX.smokeShroud();
                spawnSmokeCloud(p.x, p.footY - 48, 16, null);
              }
            }, 240);
          }
        }
      }
    }

    // Update Mordekaiser Spectral E-Claw Visual Effects
    for (let i = state.eClawEffects.length - 1; i >= 0; i--) {
      const ef = state.eClawEffects[i];
      ef.elapsed += dt;
      if (ef.elapsed >= ef.totalDur) {
        state.eClawEffects.splice(i, 1);
      }
    }

    // Update Boxing Punch Shockwaves
    for (let i = state.punchWaves.length - 1; i >= 0; i--) {
      const pw = state.punchWaves[i];
      pw.x += pw.vx * dt;
      pw.life -= dt;
      if (pw.life <= 0) state.punchWaves.splice(i, 1);
    }

    // Projectiles
    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const pr = state.projectiles[i];
      pr.x += pr.vx * dt;
      if (pr.kind === "baby") pr.phase += dt * 9;
      else pr.rot += dt * 18;

      let hitZ = null;
      for (const z of state.zombies) {
        const hitRad = z.type === "morde" ? 48 : 42;
        if (z.row === pr.row && !z.headless && !z.knockedOut && Math.abs(pr.x - z.x) < hitRad) {
          if (!hitZ || z.x < hitZ.x) hitZ = z;
        }
      }

      if (hitZ) {
        const isHeavy = pr.kind === "akali_blade";
        SFX.splat(isHeavy);
        damageZombie(
          hitZ,
          pr.damage,
          pr.x,
          pr.y,
          isHeavy,
          isHeavy ? "#26c6da" : "#69f0ae",
          0
        );
        state.projectiles.splice(i, 1);
        continue;
      }

      if (pr.x > 1420) state.projectiles.splice(i, 1);
    }

    // Sion Lawnmowers
    for (let i = state.mowers.length - 1; i >= 0; i--) {
      const m = state.mowers[i];
      m.animTime += dt;

      if (m.state === "idle") {
        m.smokeTimer -= dt;
        if (m.smokeTimer <= 0) {
          m.smokeTimer = 0.48 + Math.random() * 0.28;
          state.particles.push({
            kind: "smoke",
            x: m.x - 36,
            y: m.footY - 94,
            vx: -12 + Math.random() * 8,
            vy: -26 - Math.random() * 14,
            r: 5 + Math.random() * 5,
            color: "rgba(210, 215, 220, 0.46)",
            life: 0.55,
            maxLife: 0.55
          });
        }
      } else if (m.state === "charging") {
        m.vx = Math.min(920, m.vx + 480 * dt);
        m.x += m.vx * dt;

        state.particles.push({
          kind: "smoke",
          x: m.x - 52,
          y: m.footY - 34 + (Math.random() * 26 - 13),
          vx: -110,
          vy: (Math.random() - 0.5) * 35,
          r: 12 + Math.random() * 10,
          color: Math.random() < 0.55 ? "rgba(255, 109, 0, 0.72)" : "rgba(255, 214, 0, 0.68)",
          life: 0.26,
          maxLife: 0.26
        });

        for (const z of state.zombies) {
          if (z.row === m.row && !z.knockedOut && !z.headless && Math.abs(z.x - m.x) < 68) {
            if (z.eTargetPlant) {
              z.eTargetPlant.beingPulled = false;
              z.eTargetPlant = null;
            }
            z.knockedOut = true;
            z.hp = 0;
            z.vx = 460 + Math.random() * 180;
            z.vy = -420 - Math.random() * 120;
            SFX.splat(true);
            maybeSpawnVictoryCup(z.x, z.footY);
          }
        }

        if (m.x > 1480) state.mowers.splice(i, 1);
      }
    }

    // Update Zombies (Normal, IG Flag, and TheShy Mordekaiser!)
    for (let i = state.zombies.length - 1; i >= 0; i--) {
      const z = state.zombies[i];
      if (z.hitFlash > 0) z.hitFlash = Math.max(0, z.hitFlash - dt);
      if (z.eCooldown > 0) z.eCooldown = Math.max(0, z.eCooldown - dt);

      if (z.knockedOut) {
        z.x += z.vx * dt;
        z.footY += z.vy * dt;
        z.vy += 980 * dt;
        z.rot += dt * 10;
        if (z.footY > 900 || z.x > 1550) state.zombies.splice(i, 1);
        continue;
      }

      if (z.headless) {
        z.headlessTimer -= dt;
        z.uPhase += dt * 1.1;
        z.walkPhase = z.uPhase + 0.2 * Math.sin(z.uPhase);
        z.biteBlend = Math.max(0, z.biteBlend - dt * 6);
        z.x -= 5 * dt;
        if (z.headlessTimer <= 0) state.zombies.splice(i, 1);
        continue;
      }

      // ==================== THESHY MORDEKAISER E SKILL ("断魂一扼" NON-DAMAGING PULL) ====================
      if (z.type === "morde" && z.eState !== "none") {
        z.eTimer += dt;
        const tp = z.eTargetPlant;

        // Abort cleanly if target plant died or vanished
        if (!tp || tp.hp <= 0 || !state.plants.includes(tp)) {
          if (tp) tp.beingPulled = false;
          z.eTargetPlant = null;
          z.eState = "none";
          continue;
        }

        if (z.eState === "windup") {
          // 0.46s spectral emerald telegraph before claw clenches!
          z.biteBlend = Math.max(0, z.biteBlend - dt * 6);
          if (z.eTimer >= 0.46) {
            z.eState = "pull";
            z.eTimer = 0;
            tp.beingPulled = true;
            z.ePullStartX = tp.x;

            // Find rightmost unoccupied column directly in front of TheShy Mordekaiser!
            let bestCol = tp.col;
            for (let c = COLS - 1; c > tp.col; c--) {
              const cRect = getCellRect(z.row, c);
              if (cRect.cx <= z.x - 36) {
                const occupied = state.plants.some((op) => op !== tp && op.row === z.row && op.col === c);
                if (!occupied) {
                  bestCol = c;
                  break;
                }
              }
            }
            tp.col = bestCol;
            const destCell = getCellRect(z.row, bestCol);
            // Pull plant right in front of Mordekaiser's Nightfall mace (zero damage!)
            z.ePullDestX = Math.max(tp.x, Math.min(destCell.cx, z.x - 52));
            spawnSmokeCloud(tp.x, tp.footY - 30, 8, "rgba(24, 240, 165, 0.72)");
          }
          continue;
        } else if (z.eState === "pull") {
          // 0.32s yank across the grass!
          const prog = Math.min(1, z.eTimer / 0.32);
          const ease = 1 - Math.pow(1 - prog, 3);
          tp.x = z.ePullStartX + (z.ePullDestX - z.ePullStartX) * ease;

          if (Math.random() < 0.65) {
            spawnSplat(tp.x - 16, tp.footY - 12, "rgba(24, 235, 160, 0.75)", 1, 3.5);
          }

          if (prog >= 1) {
            tp.x = z.ePullDestX;
            tp.beingPulled = false;
            z.eTargetPlant = null;
            z.eState = "none";
            z.smashCycle = 0.05; // Immediately start raising Nightfall mace to smash!
            z.smashDealtInCycle = false;
            spawnShockwaveRing(tp.x, tp.footY - 4, "rgba(24, 235, 160, 0.75)");
          }
          continue;
        }
      }

      const meleeRange = z.type === "morde" ? 62 : 42;
      const plantTarget = state.plants.find(
        (p) => p.row === z.row && !p.stealthed && p.x <= z.x + 12 && (z.x - p.x) <= meleeRange
      );

      // Check if Mordekaiser should cast E ("断魂一扼") to pull a distant visible plant!
      if (z.type === "morde" && !plantTarget && z.eCooldown <= 0 && z.x <= 1155) {
        let pullCandidate = null;
        for (const p of state.plants) {
          const dist = z.x - p.x;
          if (p.row === z.row && !p.stealthed && !p.beingPulled && dist > meleeRange + 14 && dist <= 420) {
            if (!pullCandidate || p.x > pullCandidate.x) {
              pullCandidate = p;
            }
          }
        }

        if (pullCandidate) {
          z.eState = "windup";
          z.eTimer = 0;
          z.eCooldown = 8.5;
          z.eTargetPlant = pullCandidate;
          playBundledAudio("morde_e", 0.88);

          state.eClawEffects.push({
            row: z.row,
            footY: z.footY,
            startX: pullCandidate.x - 42,
            endX: z.x - 42,
            elapsed: 0,
            windupDur: 0.46,
            totalDur: 0.80
          });
          continue;
        }
      }

      const targetBlend = plantTarget ? 1 : 0;
      z.biteBlend += (targetBlend - z.biteBlend) * Math.min(1, dt * 11.0);

      if (plantTarget) {
        z.isBiting = true;
        if (z.type === "morde") {
          // Mordekaiser Overhead Nightfall Mace Smash: 2x Normal Zombie Damage (60 DMG per smash!)
          const prevCyc = z.smashCycle;
          z.smashCycle += dt * 1.18; // ~0.85s per colossal mace swing
          if (z.smashCycle >= 1.0) {
            z.smashCycle -= 1.0;
            z.smashDealtInCycle = false;
          }
          // Impact occurs at smashCycle === 0.56 when Nightfall slams into the turf!
          if (!z.smashDealtInCycle && z.smashCycle >= 0.56 && prevCyc < 0.56) {
            z.smashDealtInCycle = true;
            applyDamageToPlant(plantTarget, NORMAL_ZOMBIE_BITE * 2, true);
          }
        } else {
          z.chompPhase += dt * 11.2;
          z.biteTimer -= dt;
          if (z.biteTimer <= 0) {
            z.biteTimer = 0.56;
            applyDamageToPlant(plantTarget, NORMAL_ZOMBIE_BITE, false);
          }
        }
      } else {
        z.isBiting = false;
        const prevP = z.uPhase + 0.22 * Math.sin(z.uPhase) + 0.08 * Math.sin(2 * z.uPhase - 0.6);
        z.uPhase += dt * z.cycleRate * (1 - z.biteBlend * 0.85);
        const nextP = z.uPhase + 0.22 * Math.sin(z.uPhase) + 0.08 * Math.sin(2 * z.uPhase - 0.6);
        z.walkPhase = nextP;

        const dp = Math.max(0, nextP - prevP);
        const stanceSweep = 0.16 + 0.84 * Math.abs(Math.sin(nextP));
        const stepCoeff = z.type === "morde" ? 18.2 : 36.75 * z.strideScale;
        z.x -= stepCoeff * stanceSweep * dp;
      }

      const rowLeftEdge = lawnEdgesAtY(z.footY).left;
      if (z.x <= rowLeftEdge - 10) {
        const mower = state.mowers.find((m) => m.row === z.row && m.state === "idle");
        if (mower) {
          triggerSionMower(mower);
        } else if (z.x <= 95) {
          state.phase = "lost";
          pauseBgm();
          SFX.lose();
          btnNextLevel.classList.add("hidden");
          endModal.classList.add("defeat");
          endEyebrow.textContent = "DEFEAT · DEFENSE BREACHED";
          endTitle.textContent = "防线失守";
          endDesc.textContent = "姜丝突破防线闯进了屋子，全球总决赛奖杯被夺走了！";
          endOverlay.classList.add("active");
          return;
        }
      }
    }

    // Detached Limbs
    for (let i = state.gibLimbs.length - 1; i >= 0; i--) {
      const g = state.gibLimbs[i];
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      g.vy += 760 * dt;
      g.rot += g.vrot * dt;

      if (g.y >= g.groundY - 10) {
        g.y = g.groundY - 10;
        if (g.bounces < g.maxBounces) {
          g.bounces++;
          g.vy = -g.vy * 0.42;
          g.vx *= 0.65;
          g.vrot *= 0.6;
        } else {
          g.vy = 0;
          g.vx = 0;
          g.vrot = 0;
        }
      }

      g.life -= dt;
      if (g.life <= 0) state.gibLimbs.splice(i, 1);
    }

    if (
      state.spawnedIndex >= waves.length &&
      state.zombies.length === 0 &&
      !state.victoryCup
    ) {
      const c = getCellRect(2, 5);
      spawnVictoryCupAt(c.cx, c.footY);
    }

    if (state.victoryCup && !state.victoryCup.claimed) {
      state.victoryCup.vy += 680 * dt;
      state.victoryCup.y += state.victoryCup.vy * dt;
      if (state.victoryCup.y >= state.victoryCup.groundY) {
        state.victoryCup.y = state.victoryCup.groundY;
        state.victoryCup.vy = -Math.abs(state.victoryCup.vy) * 0.32;
        if (Math.abs(state.victoryCup.vy) < 25) state.victoryCup.vy = 0;
      }
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      if (pt.kind === "ring") {
        pt.r += (pt.maxR - pt.r) * Math.min(1, dt * 14);
      } else {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        if (pt.gravity) pt.vy += pt.gravity * dt;
        if (pt.kind === "smoke") pt.r += 14 * dt;
      }
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }
  }

  function maybeSpawnVictoryCup(zx, zFootY) {
    const waves = currentLevel().waves;
    const aliveRemaining = state.zombies.filter((z) => !z.headless && !z.knockedOut && z.hp > 0);
    if (state.spawnedIndex >= waves.length && aliveRemaining.length === 0 && !state.victoryCup) {
      spawnVictoryCupAt(Math.max(320, Math.min(1080, zx)), zFootY);
    }
  }

  function spawnVictoryCupAt(x, groundY) {
    state.victoryCup = {
      x,
      y: groundY - 65,
      groundY,
      vy: -220,
      claimed: false
    };
  }

  // ==================== RENDER ====================
  function drawStageBackground() {
    const lvl = currentLevel();
    const bgImg = images[lvl.bgKey] || images.bg_day_1_2 || images.bg_day_1_1;
    if (bgImg) {
      ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
    }

    if (state.phase === "playing" && state.hoverCell) {
      const { row, col } = state.hoverCell;
      if (lvl.activeRows.includes(row)) {
        const cell = getCellRect(row, col);
        const existing = state.plants.find((p) => p.row === row && p.col === col);
        const heroDef = HERO_DEFS[state.selectedTool];

        if (heroDef && !existing && images[heroDef.spriteKey]) {
          ctx.save();
          ctx.strokeStyle = "rgba(10, 200, 185, 0.55)";
          ctx.lineWidth = 2;
          ctx.strokeRect(cell.x + 4, cell.y + 4, cell.w - 8, cell.h - 8);
          ctx.globalAlpha = 0.52;
          const spr = heroDef.id === "bin" && images.bin_back ? images.bin_back : images[heroDef.spriteKey];
          const w = heroDef.id === "uzi" ? 96 : heroDef.id === "bin" ? 104 : 112;
          const h = heroDef.id === "uzi" ? 136 : heroDef.id === "bin" ? 128 : 114;
          ctx.drawImage(spr, cell.cx - w * 0.5, cell.footY - h + 8, w, h);
          ctx.restore();
        } else if (state.selectedTool === "shovel" && existing) {
          ctx.save();
          ctx.fillStyle = "rgba(232, 64, 70, 0.22)";
          ctx.strokeStyle = "rgba(240, 230, 210, 0.65)";
          ctx.lineWidth = 2;
          ctx.fillRect(cell.x + 4, cell.y + 4, cell.w - 8, cell.h - 8);
          ctx.strokeRect(cell.x + 4, cell.y + 4, cell.w - 8, cell.h - 8);
          ctx.restore();
        } else if (!state.selectedTool && existing && existing.kind === "bin") {
          // Subtle Hextech interactive hover border around clickable Bin!
          ctx.save();
          const isArmor = existing.stance === "armor";
          ctx.strokeStyle = isArmor ? "rgba(255, 213, 79, 0.72)" : "rgba(10, 200, 185, 0.78)";
          ctx.lineWidth = 2;
          chamferPath(ctx, cell.x + 5, cell.y + 5, cell.w - 10, cell.h - 10, 8);
          ctx.stroke();
          ctx.restore();
        }
      }
    }
  }

  // Authentic LoL Mordekaiser E ("断魂一扼" Spectral Emerald Claw & Ground Track)
  function drawMordekaiserEClaws() {
    for (const ef of state.eClawEffects) {
      ctx.save();
      const isPulling = ef.elapsed >= ef.windupDur;
      const windProg = Math.min(1, ef.elapsed / ef.windupDur);
      const pullProg = isPulling
        ? Math.min(1, (ef.elapsed - ef.windupDur) / (ef.totalDur - ef.windupDur))
        : 0;

      const trackLeft = ef.startX;
      const trackRight = ef.endX;
      const trackW = Math.max(40, trackRight - trackLeft);
      const cy = ef.footY - 12;

      // 1. Spectral Shadow Isles Emerald Ground Corridor
      const alpha = isPulling ? (1 - pullProg) * 0.85 : windProg * 0.78;
      const grad = ctx.createLinearGradient(trackLeft, 0, trackRight, 0);
      grad.addColorStop(0, `rgba(16, 245, 170, ${alpha * 0.55})`);
      grad.addColorStop(0.5, `rgba(8, 150, 115, ${alpha * 0.36})`);
      grad.addColorStop(1, `rgba(6, 65, 52, ${alpha * 0.15})`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect
        ? ctx.roundRect(trackLeft, cy - 26, trackW, 52, 12)
        : ctx.rect(trackLeft, cy - 26, trackW, 52);
      ctx.fill();

      ctx.strokeStyle = `rgba(56, 255, 190, ${alpha * 0.9})`;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // 2. Giant Ghostly Emerald Skeletal Claw (erupts behind plant, clenches, and rakes rightward!)
      const clawX = isPulling
        ? trackLeft + (trackRight - 36 - trackLeft) * (1 - Math.pow(1 - pullProg, 3))
        : trackLeft + 12 * (1 - windProg);
      const clench = isPulling ? 1.0 : windProg * 0.35;

      ctx.translate(clawX, cy - 10);
      ctx.globalAlpha = isPulling ? Math.max(0, 1 - pullProg * 0.55) : Math.min(1, windProg * 1.4);

      // Eerie emerald aura glow
      const cg = ctx.createRadialGradient(14, -8, 4, 14, -8, 56);
      cg.addColorStop(0, "rgba(110, 255, 210, 0.75)");
      cg.addColorStop(0.55, "rgba(12, 195, 135, 0.35)");
      cg.addColorStop(1, "rgba(0, 90, 65, 0)");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(14, -8, 56, 0, Math.PI * 2);
      ctx.fill();

      // 4 Curved Spectral Armored Claw Talons closing rightward!
      const talonOffsets = [-22, -8, 7, 21];
      talonOffsets.forEach((oy, idx) => {
        ctx.save();
        ctx.translate(0, oy);
        const curl = clench * 0.38;
        ctx.rotate(curl);
        ctx.fillStyle = idx % 2 === 0 ? "#26ffba" : "#00bfa5";
        ctx.strokeStyle = "#04382c";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-18, 0);
        ctx.quadraticCurveTo(2, -16 + clench * 6, 36 - clench * 8, -4 + clench * 10);
        ctx.quadraticCurveTo(10, -3, -10, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });

      ctx.restore();
    }
  }

  function drawPlants() {
    const sortedPlants = [...state.plants].sort((a, b) => a.row - b.row || a.col - b.col);

    for (const p of sortedPlants) {
      if (p.kind === "knight" && p.stealthed) continue;

      ctx.save();
      ctx.translate(p.x, p.footY);

      ctx.fillStyle = "rgba(18, 42, 8, 0.34)";
      ctx.beginPath();
      ctx.ellipse(0, 0, 38, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      // Subtle emerald drag aura while being pulled by TheShy Mordekaiser E!
      if (p.beingPulled) {
        ctx.strokeStyle = "rgba(40, 255, 185, 0.85)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, -38, 44, 52, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (p.kind === "bin") {
        // ==================== 钢背兽 BIN DUAL-STANCE RENDERING ====================
        const isArmor = p.stance === "armor";
        const isHovered =
          state.phase === "playing" &&
          !state.selectedTool &&
          state.hoverCell &&
          state.hoverCell.row === p.row &&
          state.hoverCell.col === p.col;

        // Ground Hextech Stance Ring (Gold Shield for 钢背形态 | Cyan-Pink Combat for 健身形态)
        ctx.save();
        ctx.strokeStyle = isArmor ? "rgba(255, 213, 79, 0.65)" : "rgba(10, 200, 185, 0.68)";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(0, -1, 42, 13, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // 180-degree spin-flip scaleX when player clicks to toggle stance!
        let flipScaleX = 1;
        if (p.flipTimer > 0) {
          const prog = 1 - p.flipTimer / p.flipTotal;
          flipScaleX = Math.max(0.08, Math.abs(Math.cos(prog * Math.PI)));
        }

        ctx.save();
        ctx.scale(flipScaleX, 1);

        if (isArmor) {
          // STANCE 1: 钢背形态 (BIN Back-Turned Iron Wall!)
          const breathe = Math.sin(p.swayPhase * 0.7) * 0.018;
          ctx.scale(1 + breathe, 1 - breathe);

          if (p.armorBlockFlash > 0) {
            ctx.filter = "brightness(1.28) drop-shadow(0 0 10px rgba(255, 213, 79, 0.85))";
          }

          if (images.bin_back) {
            const w = 108;
            const h = 135;
            ctx.drawImage(images.bin_back, -w * 0.5, -h + 8, w, h);
          }

          // Hexagonal Golden Shield Ripple on back when absorbing hits!
          if (p.armorBlockFlash > 0) {
            const fa = p.armorBlockFlash / 0.22;
            ctx.filter = "none";
            ctx.strokeStyle = `rgba(255, 224, 102, ${fa * 0.9})`;
            ctx.fillStyle = `rgba(255, 213, 79, ${fa * 0.22})`;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            for (let k = 0; k < 6; k++) {
              const ang = (k / 6) * Math.PI * 2 - Math.PI / 6;
              const hx = Math.cos(ang) * 34;
              const hy = -64 + Math.sin(ang) * 38;
              if (k === 0) ctx.moveTo(hx, hy);
              else ctx.lineTo(hx, hy);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
        } else {
          // STANCE 2: 健身形态 (Articulated 3-Punch Boxer + Breather Weave!)
          const weaveX = p.punchStep === 0 ? Math.sin(p.swayPhase * 1.3) * 3.2 : 0;
          const weaveY = p.punchStep === 0 ? -Math.abs(Math.cos(p.swayPhase * 1.3)) * 3.0 : 0;

          let lungeX = 0;
          let bodyTilt = 0;
          let leadDx = 0, leadAng = Math.sin(p.swayPhase * 1.3) * 4;
          let rearDx = 0, rearAng = -Math.sin(p.swayPhase * 1.3) * 4;

          if (p.punchStep > 0) {
            const u = 1 - p.punchStepTimer / p.punchStepDur;
            const thrust = Math.sin(u * Math.PI); // 0 -> 1 -> 0 smooth snap!
            if (p.punchStep === 1) {
              // Punch 1: Fast Lead Jab
              lungeX = thrust * 7;
              bodyTilt = thrust * 4;
              leadDx = thrust * 11;
              leadAng = thrust * 38;
              rearAng = -thrust * 8;
            } else if (p.punchStep === 2) {
              // Punch 2: Straight Cross
              lungeX = thrust * 12;
              bodyTilt = thrust * 7;
              leadAng = -thrust * 10;
              rearDx = thrust * 24;
              rearAng = thrust * 26;
            } else if (p.punchStep === 3) {
              // Punch 3: Explosive Heavy Haymaker Finisher!
              const coil = u < 0.25 ? -(u / 0.25) * 6 : Math.sin(((u - 0.25) / 0.75) * Math.PI) * 20;
              const pThrust = u < 0.25 ? 0 : Math.sin(((u - 0.25) / 0.75) * Math.PI);
              lungeX = coil;
              bodyTilt = pThrust * 11;
              leadDx = pThrust * 8;
              leadAng = pThrust * 20;
              rearDx = pThrust * 34;
              rearAng = pThrust * 34;
            }
          }

          const S_BOX = 0.84;
          ctx.translate(weaveX + lungeX, weaveY + 6);
          ctx.scale(S_BOX, S_BOX);

          // 1. Lead Arm (front-right shoulder)
          drawBone(ctx, "bin_arm_lead", [23.8 + leadDx, -74.8 - leadDx * 0.12], leadAng);
          // 2. Boxer Body + Leaf Base
          drawBone(ctx, "bin_box_body", [0, 0], bodyTilt);
          // 3. Rear Power Cross Arm
          drawBone(ctx, "bin_arm_rear", [-47.6 + rearDx, -73.44 - rearDx * 0.16], rearAng);
        }

        ctx.restore();

        // Sleek Hextech Stance-Switch Interactive Pill on Mouse Hover!
        if (isHovered) {
          ctx.save();
          const bw = 114, bh = 22;
          ctx.fillStyle = "rgba(7, 15, 28, 0.92)";
          chamferPath(ctx, -bw * 0.5, -146, bw, bh, 5);
          ctx.fill();
          ctx.strokeStyle = isArmor ? "#ffd54f" : "#0ac8b9";
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.fillStyle = "#f0e6d2";
          ctx.font = '700 11px "Microsoft YaHei", sans-serif';
          ctx.textAlign = "center";
          ctx.fillText(isArmor ? "点击切：健身出拳" : "点击切：钢背抗伤", 0, -131);
          ctx.restore();
        }

        ctx.restore();
        continue;
      }

      if (p.kind === "uzi") {
        // ==================== UZI ARTICULATED TROPHY-PRODUCE ACTION ====================
        // Stage 0 (sunTimer > 2.6s): Calm idle sway, arms & cup relaxed (+4.2px)
        // Stage 1 (1.75s < sunTimer <= 2.6s): Deep squat charge-up + trembling golden energy ring
        // Stage 2 (0s < sunTimer <= 1.75s): 3 joyous jumping trophy-hoist pumps overhead (-13px lift + sunburst!)
        // Stage 3 (sunProducePop > 0): Climax upward pop & smooth landing back into sunflower leaves
        let swayRot = Math.sin(p.swayPhase) * 0.044;
        let sx = 1 + Math.sin(p.swayPhase * 2) * 0.02;
        let sy = 1 - Math.sin(p.swayPhase * 2) * 0.02;
        let bodyJumpY = 0;
        let tremorX = 0;
        let armLiftPx = 4.2 + Math.sin(p.swayPhase * 2) * 0.7;
        let armTilt = 0;
        let glowIntensity = 0;

        if (p.sunProducePop > 0) {
          const popProg = 1 - p.sunProducePop / 0.58; // 0 -> 1
          const settle = Math.pow(1 - popProg, 2.1);
          bodyJumpY = -12.5 * settle;
          sx = 1 - 0.07 * settle + Math.sin(popProg * Math.PI) * 0.05;
          sy = 1 + 0.11 * settle;
          armLiftPx = 4.2 - 17.5 * settle;
          glowIntensity = settle;
        } else if (p.sunTimer <= 2.6 && p.sunTimer > 1.75) {
          // Stage 1: Squat & Charge-Up ("蹲身蓄力聚金光")
          const u = (2.6 - p.sunTimer) / 0.85; // 0 -> 1
          const crouch = Math.sin(u * Math.PI * 0.5);
          sx = 1 + 0.13 * crouch;
          sy = 1 - 0.14 * crouch;
          bodyJumpY = 5.5 * crouch;
          tremorX = Math.sin(state.time * 48) * (1.8 * crouch);
          armLiftPx = 4.2 + 3.8 * crouch;
          swayRot = Math.sin(state.time * 28) * 0.03 * crouch;
          glowIntensity = 0.25 + 0.35 * crouch;

          // Expanding golden charge ring around sunflower leaf base
          ctx.save();
          ctx.strokeStyle = `rgba(255, 215, 64, ${0.25 + 0.55 * crouch})`;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.ellipse(0, -2, 34 + 14 * (1 - u), 10 + 4 * (1 - u), 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        } else if (p.sunTimer <= 1.75) {
          // Stage 2: 3 Celebratory Jumping Trophy-Hoist Pumps ("狂喜三连蹦跳举杯！")
          const u = Math.max(0, Math.min(1, (1.75 - p.sunTimer) / 1.75)); // 0 -> 1
          const hop = Math.abs(Math.sin(u * 3 * Math.PI)); // 3 distinct upward pumps!
          const uncrouch = Math.min(1, u * 5.0);
          const amp = 0.72 + 0.28 * u;

          bodyJumpY = 5.5 * (1 - uncrouch) - hop * 12.5 * amp;
          sx = 1 + 0.07 * (1 - hop) - 0.06 * hop;
          sy = 1 - 0.07 * (1 - hop) + 0.10 * hop;
          swayRot = Math.sin(u * Math.PI * 3) * 0.105;
          armLiftPx = 4.2 - (4.5 + 12.5 * hop * amp) * uncrouch;
          armTilt = Math.sin(u * Math.PI * 6) * 0.055;
          glowIntensity = 0.55 + 0.45 * Math.max(u, hop);

          // Ground golden pulse ring synced with each jump!
          ctx.save();
          ctx.strokeStyle = `rgba(255, 224, 102, ${(1 - hop * 0.5) * 0.72})`;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.ellipse(0, -1, 38 + hop * 10, 11 + hop * 3, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Redraw responsive shadow squeeze when Uzi jumps into the air
        if (bodyJumpY < -1) {
          ctx.save();
          ctx.fillStyle = "rgba(255, 215, 64, 0.18)";
          ctx.beginPath();
          ctx.ellipse(0, 0, Math.max(22, 38 + bodyJumpY * 0.7), Math.max(6, 11 + bodyJumpY * 0.2), 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        ctx.translate(tremorX, bodyJumpY);
        ctx.rotate(swayRot);
        ctx.scale(sx, sy);

        // Golden Championship Sunburst & Halo behind hoisted Summoner's Cup!
        if (glowIntensity > 0.02) {
          const cupCenterY = -104 + armLiftPx;
          ctx.save();
          ctx.translate(0, cupCenterY);

          const haloR = 46 + 22 * glowIntensity;
          const halo = ctx.createRadialGradient(0, 0, 5, 0, 0, haloR);
          halo.addColorStop(0, `rgba(255, 248, 185, ${0.82 * glowIntensity})`);
          halo.addColorStop(0.5, `rgba(255, 202, 40, ${0.46 * glowIntensity})`);
          halo.addColorStop(1, "rgba(255, 160, 0, 0)");
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(0, 0, haloR, 0, Math.PI * 2);
          ctx.fill();

          // Rotating 8-point Worlds golden rays when hoisting!
          if (glowIntensity > 0.42) {
            const rayAlpha = Math.min(1, (glowIntensity - 0.42) / 0.58) * 0.65;
            ctx.rotate(state.time * 2.6);
            ctx.fillStyle = `rgba(255, 236, 140, ${rayAlpha})`;
            for (let r = 0; r < 8; r++) {
              ctx.rotate(Math.PI / 4);
              ctx.beginPath();
              ctx.moveTo(-4, 0);
              ctx.lineTo(0, -(36 + 18 * glowIntensity));
              ctx.lineTo(4, 0);
              ctx.closePath();
              ctx.fill();
            }
          }
          ctx.restore();
        }

        if (images.uzi_body && images.uzi_arms_cup) {
          const w = 118;
          const h = 164;
          // 1. Articulated Raised Arms + World Championship Trophy (slides smoothly out of RNG sleeves!)
          ctx.save();
          ctx.translate(0, armLiftPx);
          ctx.rotate(armTilt);
          if (glowIntensity > 0.05) {
            ctx.filter = `brightness(${1 + 0.32 * glowIntensity}) saturate(${1 + 0.18 * glowIntensity})`;
          }
          ctx.drawImage(images.uzi_arms_cup, -w * 0.5, -h + 9, w, h);
          ctx.restore();

          // 2. Uzi Head + RNG Black-Gold Jersey Cuffs + Sunflower Petals & Leaf Collar
          ctx.save();
          if (glowIntensity > 0.15) {
            ctx.filter = `brightness(${1 + 0.14 * glowIntensity})`;
          }
          ctx.drawImage(images.uzi_body, -w * 0.5, -h + 9, w, h);
          ctx.restore();
        } else if (images.uzi_normal) {
          const w = 98;
          const h = 140;
          ctx.drawImage(images.uzi_normal, -w * 0.5, -h + 8, w, h);
        }
      } else if (p.stealthStrikeAnim > 0) {
        const t = 1 - p.stealthStrikeAnim / 0.68;
        const lungeX = Math.sin(Math.min(1, t * 2.1) * Math.PI) * 28;

        ctx.strokeStyle = "rgba(80, 240, 255, 0.8)";
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.arc(lungeX + 28, -56, 48, -0.85, 0.85);
        ctx.stroke();

        if (images.knight_stealth) {
          const w = 172;
          const h = 128;
          ctx.drawImage(images.knight_stealth, -w * 0.46 + lungeX, -h + 8, w, h);
        }
      } else if (images.knight_normal) {
        let swayRot = Math.sin(p.swayPhase) * 0.038;
        let sx = 1 + Math.sin(p.swayPhase * 2) * 0.018;
        let sy = 1 - Math.sin(p.swayPhase * 2) * 0.018;

        if (p.attackAnim > 0) {
          const a = 1 - p.attackAnim / 0.34;
          swayRot += Math.sin(a * Math.PI) * 0.09;
          sx = 1 + Math.sin(a * Math.PI) * 0.09;
          sy = 1 - Math.sin(a * Math.PI) * 0.06;
        }

        ctx.rotate(swayRot);
        ctx.scale(sx, sy);
        const w = 116;
        const h = 118;
        ctx.drawImage(images.knight_normal, -w * 0.5, -h + 8, w, h);
      }

      ctx.restore();
    }
  }

  const BONE_PIVOTS = {
    zb_arm_front: [27.04, 13.52],
    zb_arm_back: [27.04, 13.52],
    zb_head_upper: [83.72, 120.12],
    zb_jaw: [50.44, 5.72],
    zb_shoe_front: [63.44, 12.48],
    zb_shoe_back: [63.44, 12.48],
    zb_pelvis: [44.2, 11.96],
    zb_back_thigh: [37.96, 9.88],
    zb_back_calf: [30.16, 10.4],
    zb_front_thigh: [21.84, 9.88],
    zb_front_shin: [12.48, 6.76],
    zb_torso: [81.12, 122.2],
    ig_part_flag_arm: [38, 189],
    ig_part_glow_arm: [2, 95],
    ig_part_body: [47, 109],
    // TheShy Mordekaiser Skeletal Pivots
    mk_mace_arm: [129.08, 72.52],
    mk_claw_arm: [26.32, 8.4],
    mk_thigh_back: [20.16, 7.0],
    mk_thigh_front: [20.16, 7.0],
    mk_boot_back: [23.24, 6.72],
    mk_boot_front: [23.24, 6.72],
    mk_torso: [59.64, 132.16],
    // Bin 健身形态 Boxing Pivots
    bin_box_body: [61.2, 153.68],
    bin_arm_lead: [18.7, 38.42],
    bin_arm_rear: [16.66, 15.98]
  };

  function fkPoint(origin, dx, dy, deg) {
    const rad = (deg * Math.PI) / 180;
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    return [origin[0] + dx * c - dy * s, origin[1] + dx * s + dy * c];
  }

  function drawBone(ctx, key, pos, deg, scaleX = 1, scaleY = 1) {
    const spr = images[key];
    const piv = BONE_PIVOTS[key];
    if (!spr || !piv) return;
    ctx.save();
    ctx.translate(pos[0], pos[1]);
    ctx.rotate((deg * Math.PI) / 180);
    if (scaleX !== 1 || scaleY !== 1) ctx.scale(scaleX, scaleY);
    ctx.drawImage(spr, -piv[0], -piv[1]);
    ctx.restore();
  }

  function computeLegPose(p, strideDamp, buckleDeg) {
    const thigh = (23.0 * Math.cos(p) + 2.0) * strideDamp;
    const swing = Math.max(0, -Math.sin(p)) * strideDamp;
    const stance = Math.max(0, Math.sin(p)) * strideDamp;
    const knee = -Math.pow(swing, 0.85) * 42.0 - stance * 5.0 - buckleDeg;
    const shoeWorld = (15.0 * mathCos(p) - 6.0 * swing) * strideDamp;
    return { thigh, knee, shoeWorld };
  }

  function mathCos(x) {
    return Math.cos(x);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function drawMordekaiserSkeleton(ctx, z, collapseEase) {
    const p = z.walkPhase;
    const bb = z.biteBlend;
    const inECast = z.eState !== "none";
    const strideDamp = inECast ? 0.12 : (1 - bb * 0.85) * (1 - collapseEase * 0.5);
    const buckle = collapseEase * 34;

    const bThigh = (19.0 * Math.cos(p) + 2.0) * strideDamp;
    const bKnee = -Math.pow(Math.max(0, -Math.sin(p)) * strideDamp, 0.85) * 32.0 - buckle;
    const fThigh = (19.0 * Math.cos(p + Math.PI) + 2.0) * strideDamp;
    const fKnee = -Math.pow(Math.max(0, -Math.sin(p + Math.PI)) * strideDamp, 0.85) * 32.0 - buckle;

    // Ground-locked iron sabaton sole calculation
    const bkRel = fkPoint([-10, 4], -8, 35.6, bThigh);
    const fkRel = fkPoint([10, 4], -8, 35.6, fThigh);
    const bSoleY = bkRel[1] + Math.cos(((bThigh + bKnee) * Math.PI) / 180) * 69;
    const fSoleY = fkRel[1] + Math.cos(((fThigh + fKnee) * Math.PI) / 180) * 69;
    const soleReach = Math.max(bSoleY, fSoleY);

    const hip = [4, -soleReach + bb * 3 + collapseEase * 22];

    // Torso & Nightfall Mace Angles
    let torsoAng = -3.0 + Math.sin(p * 2 - 0.5) * 3.0 * strideDamp;
    let clawAng = 10 - Math.cos(p - 0.3) * 14 * strideDamp;
    let maceAng = -6 + Math.cos(p - 0.3) * 11 * strideDamp;

    if (inECast) {
      // E Skill ("断魂一扼"): Left claw thrusts forward glowing emerald, then yanks back!
      const isPull = z.eState === "pull";
      const pullT = isPull ? Math.min(1, z.eTimer / 0.32) : 0;
      torsoAng = isPull ? -2 + pullT * 8 : -7;
      clawAng = isPull ? 62 - pullT * 48 : 62;
      maceAng = 14;
    } else if (bb > 0.02) {
      // Nightfall Overhead Mace Smash cycle (0..1):
      // 0..0.46: raise mace high back/overhead (+28 deg)
      // 0.46..0.58: violent downward SLAM (-64 deg) onto plant!
      // 0.58..1.0: heave heavy mace back to neutral (-6 deg)
      const sc = z.smashCycle;
      let targetMace = -6;
      let targetTorso = -4;
      if (sc < 0.46) {
        const u = sc / 0.46;
        const ease = Math.sin(u * Math.PI * 0.5);
        targetMace = lerp(-6, 28, ease);
        targetTorso = lerp(-4, 5, ease); // lean back slightly for massive wind-up!
      } else if (sc < 0.58) {
        const u = (sc - 0.46) / 0.12;
        const ease = u * u;
        targetMace = lerp(28, -64, ease);
        targetTorso = lerp(5, -12, ease); // slam forward!
      } else {
        const u = (sc - 0.58) / 0.42;
        const ease = 1 - Math.pow(1 - u, 2);
        targetMace = lerp(-64, -6, ease);
        targetTorso = lerp(-12, -4, ease);
      }
      maceAng = lerp(maceAng, targetMace, bb);
      torsoAng = lerp(torsoAng, targetTorso, bb);
      clawAng = lerp(clawAng, 22, bb);
    }

    torsoAng += collapseEase * 42;
    const torOrigin = [hip[0], hip[1] + 4];

    // 1. Back Claw Arm (with emerald soul glow during E cast!)
    const clawShoulder = fkPoint(torOrigin, -32, -48, torsoAng);
    drawBone(ctx, "mk_claw_arm", clawShoulder, torsoAng + clawAng);
    if (inECast) {
      const palmPos = fkPoint(clawShoulder, -20, 44, torsoAng + clawAng);
      const g = ctx.createRadialGradient(palmPos[0], palmPos[1], 2, palmPos[0], palmPos[1], 26);
      g.addColorStop(0, "rgba(120, 255, 215, 0.9)");
      g.addColorStop(1, "rgba(16, 200, 140, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(palmPos[0], palmPos[1], 26, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Back Iron Leg
    const bHip = [hip[0] - 10, hip[1] + 4];
    const bKneePos = fkPoint(bHip, -8, 35.6, bThigh);
    drawBone(ctx, "mk_thigh_back", bHip, bThigh);
    drawBone(ctx, "mk_boot_back", bKneePos, bThigh + bKnee);

    // 3. Front Iron Leg
    const fHip = [hip[0] + 10, hip[1] + 4];
    const fKneePos = fkPoint(fHip, -8, 35.6, fThigh);
    drawBone(ctx, "mk_thigh_front", fHip, fThigh);
    drawBone(ctx, "mk_boot_front", fKneePos, fThigh + fKnee);

    // 4. Armored Torso + TheShy Horned Helmet
    drawBone(ctx, "mk_torso", torOrigin, torsoAng);

    // 5. Foreground Nightfall Colossal Mace Arm!
    const maceShoulder = fkPoint(torOrigin, 22, -52, torsoAng);
    drawBone(ctx, "mk_mace_arm", maceShoulder, torsoAng + maceAng);
  }

  function drawZombies() {
    const sorted = [...state.zombies].sort((a, b) => a.row - b.row || b.x - a.x);

    for (const z of sorted) {
      ctx.save();
      ctx.translate(z.x, z.footY);

      if (!z.knockedOut) {
        const sw = z.type === "morde" ? 36 : 24;
        const sh = z.type === "morde" ? 10 : 7;
        ctx.fillStyle = "rgba(15, 32, 8, 0.36)";
        ctx.beginPath();
        ctx.ellipse(0, 0, sw, sh, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      if (z.knockedOut) {
        ctx.translate(0, -56);
        ctx.rotate(z.rot);
        ctx.translate(0, 56);
      }

      let collapseEase = 0;
      if (z.headless) {
        const c = Math.max(0, Math.min(1, 1 - z.headlessTimer / 0.74));
        collapseEase = c * c;
        ctx.globalAlpha = Math.max(0, 1 - Math.max(0, (c - 0.55) / 0.45));
      }

      if (z.hitFlash > 0) {
        ctx.filter = "brightness(1.52) saturate(1.08)";
      }

      ctx.scale(z.strideScale, z.strideScale);

      if (z.type === "morde") {
        drawMordekaiserSkeleton(ctx, z, collapseEase);
        ctx.restore();
        continue;
      }

      const p = z.walkPhase;
      const bb = z.biteBlend;
      const strideDamp = (1 - bb * 0.82) * (1 - collapseEase * 0.45);
      const buckle = collapseEase * 38;

      const backLeg = computeLegPose(p, strideDamp, buckle);
      const frontLeg = computeLegPose(p + Math.PI, strideDamp, buckle);

      const bkRel = fkPoint([-8, 4], -20, 52, backLeg.thigh);
      const baRel = fkPoint(bkRel, -8, 48, backLeg.thigh + backLeg.knee);
      const fkRel = fkPoint([8, 4], 1, 35, frontLeg.thigh);
      const faRel = fkPoint(fkRel, 30, 60, frontLeg.thigh + frontLeg.knee);
      const soleReachY = Math.max(baRel[1] + 23, faRel[1] + 23);

      const crouchDrop = bb * 3.5 + collapseEase * 18;
      const hip = [6, -soleReachY + crouchDrop];

      const walkTorso = -4.5 + z.leanBias + Math.sin(p * 2 - 0.55) * 4.2;
      const eatTorso = -10.5 + Math.sin(z.chompPhase) * 3.8;
      const torsoAng = lerp(walkTorso, eatTorso, bb) + collapseEase * 46;

      const bHip = [hip[0] - 8, hip[1] + 4];
      const bKnee = fkPoint(bHip, -20, 52, backLeg.thigh);
      const bAnk = fkPoint(bKnee, -8, 48, backLeg.thigh + backLeg.knee);

      const fHip = [hip[0] + 8, hip[1] + 4];
      const fKnee = fkPoint(fHip, 1, 35, frontLeg.thigh);
      const fAnk = fkPoint(fKnee, 30, 60, frontLeg.thigh + frontLeg.knee);

      if (z.type === "flag") {
        drawBone(ctx, "zb_back_thigh", bHip, backLeg.thigh);
        drawBone(ctx, "zb_back_calf", bKnee, backLeg.thigh + backLeg.knee);
        drawBone(ctx, "zb_shoe_back", bAnk, backLeg.shoeWorld);

        drawBone(ctx, "zb_pelvis", [hip[0] + 2, hip[1] + 2], torsoAng * 0.4, 0.72, 0.92);

        drawBone(ctx, "zb_front_shin", fKnee, frontLeg.thigh + frontLeg.knee);
        drawBone(ctx, "zb_front_thigh", fHip, frontLeg.thigh);
        drawBone(ctx, "zb_shoe_front", fAnk, frontLeg.shoeWorld);

        const bodyOrigin = [hip[0] + 2, hip[1] + 8];
        const glowShoulder = fkPoint(bodyOrigin, 28, -24, torsoAng);
        const flagShoulder = fkPoint(bodyOrigin, -36, -28, torsoAng);

        if (!z.lostArm) {
          const walkGlowAng = torsoAng - Math.cos(p) * 15;
          const eatGlowAng = torsoAng + 24 + Math.sin(z.chompPhase) * 18;
          drawBone(ctx, "ig_part_glow_arm", glowShoulder, lerp(walkGlowAng, eatGlowAng, bb));
        }

        drawBone(ctx, "ig_part_body", bodyOrigin, torsoAng);

        const walkFlagAng = torsoAng + Math.sin(p + 0.45) * 7.5;
        const eatFlagAng = torsoAng + 14 - Math.sin(z.chompPhase) * 14;
        drawBone(ctx, "ig_part_flag_arm", flagShoulder, lerp(walkFlagAng, eatFlagAng, bb));
      } else {
        const torOrigin = [hip[0] + 3, hip[1] + 6];

        const walkBackArm = torsoAng + 16 - Math.cos(p - 0.35) * 19;
        const eatBackArm = torsoAng + 54 - Math.sin(z.chompPhase) * 20;
        const backArmAng = lerp(walkBackArm, eatBackArm, bb) - collapseEase * 25;

        const walkFrontArm = torsoAng + 13 + Math.cos(p - 0.35) * 21;
        const eatFrontArm = torsoAng + 50 + Math.sin(z.chompPhase) * 22;
        const frontArmAng = lerp(walkFrontArm, eatFrontArm, bb) - collapseEase * 22;

        const backShoulder = fkPoint(torOrigin, -46, -68, torsoAng);
        drawBone(ctx, "zb_arm_back", backShoulder, backArmAng);

        drawBone(ctx, "zb_back_thigh", bHip, backLeg.thigh);
        drawBone(ctx, "zb_back_calf", bKnee, backLeg.thigh + backLeg.knee);
        drawBone(ctx, "zb_shoe_back", bAnk, backLeg.shoeWorld);

        drawBone(ctx, "zb_pelvis", [hip[0], hip[1] + 2], torsoAng * 0.4);

        drawBone(ctx, "zb_front_shin", fKnee, frontLeg.thigh + frontLeg.knee);
        drawBone(ctx, "zb_front_thigh", fHip, frontLeg.thigh);
        drawBone(ctx, "zb_shoe_front", fAnk, frontLeg.shoeWorld);

        drawBone(ctx, "zb_torso", torOrigin, torsoAng);

        if (!z.headless) {
          const walkHead = torsoAng * 0.65 + Math.sin(p * 2 - 1.15) * 5.2;
          const eatHead = torsoAng * 0.8 - 4 + Math.sin(z.chompPhase) * 6.5;
          const headAng = lerp(walkHead, eatHead, bb);

          const walkJaw = 3.0 + (0.5 + 0.5 * Math.sin(p - 0.4)) * 5.5;
          const eatJaw = 2.0 + Math.pow(0.5 + 0.5 * Math.sin(z.chompPhase), 1.3) * 16.5;
          const jawOpen = lerp(walkJaw, eatJaw, bb);

          const neckPos = fkPoint(torOrigin, -38, -88, torsoAng);
          const jawPos = fkPoint(neckPos, -5, -18, headAng);
          drawBone(ctx, "zb_jaw", jawPos, headAng - jawOpen);
          drawBone(ctx, "zb_head_upper", neckPos, headAng);
        }

        if (!z.lostArm) {
          const frontShoulder = fkPoint(torOrigin, -18, -68, torsoAng);
          drawBone(ctx, "zb_arm_front", frontShoulder, frontArmAng);
        }
      }

      ctx.restore();
    }

    for (const g of state.gibLimbs) {
      const spr = images[g.imgKey];
      if (!spr) continue;
      ctx.save();
      ctx.globalAlpha = Math.min(1, g.life / 0.45);
      ctx.translate(g.x, g.y);
      ctx.rotate(g.rot);
      const scale = g.gibScale || 0.55;
      ctx.drawImage(
        spr,
        (-spr.width * scale) * 0.5,
        (-spr.height * scale) * 0.5,
        spr.width * scale,
        spr.height * scale
      );
      ctx.restore();
    }
  }

  function drawMowers() {
    for (const m of state.mowers) {
      ctx.save();
      ctx.translate(m.x, m.footY);

      ctx.fillStyle = "rgba(0, 0, 0, 0.36)";
      ctx.beginPath();
      ctx.ellipse(0, -2, 48, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      const chugY = m.state === "charging"
        ? Math.sin(m.animTime * 38) * 2.5
        : Math.sin(state.time * 10 + m.row) * 1.0;
      ctx.translate(0, chugY);

      if (images.sion_mower) {
        const w = 128;
        const h = 102;
        ctx.drawImage(images.sion_mower, -w * 0.5, -h + 8, w, h);
      }

      if (m.state === "charging") {
        const fIdx = Math.floor(m.animTime * 15) % 4;
        const fb = images[`sion_fireball_${fIdx}`] || images.sion_fireball_0;
        if (fb) {
          ctx.globalAlpha = 0.88;
          ctx.drawImage(fb, -95, -92, 195, 102);
        }
      }

      ctx.restore();
    }
  }

  function drawProjectiles() {
    // Draw Bin's Boxing Fist Wind Shockwaves!
    for (const pw of state.punchWaves) {
      ctx.save();
      const t = pw.life / pw.maxLife;
      ctx.globalAlpha = Math.min(1, t * 1.35);
      ctx.translate(pw.x, pw.y);
      const rad = pw.heavy ? 36 : 24;

      // Glowing crescent fist-wind arc + fist core!
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, rad * 1.25);
      g.addColorStop(0, "rgba(255, 255, 255, 0.92)");
      g.addColorStop(0.5, pw.color);
      g.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rad * 1.15, -1.1, 1.1);
      ctx.fill();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = pw.heavy ? 4.5 : 3;
      ctx.beginPath();
      ctx.arc(4, 0, rad * 0.85, -0.95, 0.95);
      ctx.stroke();
      ctx.restore();
    }

    for (const pr of state.projectiles) {
      ctx.save();
      ctx.translate(pr.x, pr.y);

      if (pr.kind === "baby") {
        ctx.translate(0, Math.sin(pr.phase) * 3);
        if (images.baby_proj) {
          ctx.drawImage(images.baby_proj, -56, -28, 96, 54);
        }
      } else {
        const grad = ctx.createRadialGradient(0, 0, 3, 0, 0, 28);
        grad.addColorStop(0, "rgba(255, 255, 255, 0.9)");
        grad.addColorStop(0.5, "rgba(0, 229, 255, 0.65)");
        grad.addColorStop(1, "rgba(0, 184, 212, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, 28, 0, Math.PI * 2);
        ctx.fill();

        ctx.rotate(pr.rot);
        ctx.fillStyle = "#e0f7fa";
        ctx.strokeStyle = "#00838f";
        ctx.lineWidth = 2.2;
        for (let b = 0; b < 3; b++) {
          ctx.rotate((Math.PI * 2) / 3);
          ctx.beginPath();
          ctx.moveTo(0, -4);
          ctx.lineTo(25, 0);
          ctx.lineTo(0, 4);
          ctx.lineTo(-7, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }

      ctx.restore();
    }
  }

  function drawTrophies() {
    for (const tr of state.fallingTrophies) {
      ctx.save();
      ctx.translate(tr.x, tr.y);
      const pulse = 0.5 + 0.5 * Math.sin(tr.phase * 1.6);
      const s = 1 + Math.sin(tr.phase) * 0.05;
      ctx.scale(s, s);

      // 1. High-contrast warm golden ground/backdrop spotlight disk
      const g = ctx.createRadialGradient(0, -28, 6, 0, -28, 52);
      g.addColorStop(0, "rgba(255, 248, 185, 0.95)");
      g.addColorStop(0.45, "rgba(255, 196, 24, 0.58)");
      g.addColorStop(0.78, "rgba(255, 160, 0, 0.24)");
      g.addColorStop(1, "rgba(255, 160, 0, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -28, 52, 0, Math.PI * 2);
      ctx.fill();

      // 2. Rotating golden sunburst rays inside the halo
      ctx.save();
      ctx.translate(0, -28);
      ctx.rotate(state.time * 1.1 + tr.phase * 0.2);
      ctx.fillStyle = `rgba(255, 238, 130, ${0.26 + 0.14 * pulse})`;
      for (let r = 0; r < 8; r++) {
        ctx.rotate(Math.PI / 4);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-5, -44);
        ctx.lineTo(5, -44);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 3. Eye-catching Pulsing Double Golden Halo Ring (清晰醒目的双层高亮鎏金光圈!)
      ctx.save();
      ctx.strokeStyle = `rgba(255, 224, 82, ${0.82 + 0.18 * pulse})`;
      ctx.lineWidth = 3.0;
      ctx.shadowColor = "#ffb300";
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(0, -28, 36 + pulse * 3.5, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(255, 250, 215, ${0.65 - 0.25 * pulse})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, -28, 42 + pulse * 5.0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // 4. Summoner's Cup with crisp golden rim glow
      if (images.trophy) {
        ctx.save();
        ctx.shadowColor = "#ffd54f";
        ctx.shadowBlur = 14;
        ctx.drawImage(images.trophy, -26, -69, 52, 82);
        ctx.restore();
      }
      ctx.restore();
    }

    if (state.victoryCup && !state.victoryCup.claimed) {
      const vc = state.victoryCup;
      ctx.save();
      ctx.translate(vc.x, vc.y);

      ctx.save();
      ctx.translate(0, -38);
      ctx.rotate(state.time * 0.8);
      ctx.fillStyle = "rgba(240, 230, 210, 0.32)";
      for (let i = 0; i < 8; i++) {
        ctx.rotate(Math.PI / 4);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-10, -70);
        ctx.lineTo(10, -70);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      if (images.trophy) {
        ctx.drawImage(images.trophy, -32, -88, 64, 102);
      }
      ctx.restore();
    }
  }

  function drawParticles() {
    for (const pt of state.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      if (pt.kind === "ring") {
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(pt.x, pt.y, pt.r, pt.r * 0.34, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // ==================== HEXTECH BLACK-GOLD PRESTIGE HUD ====================
  function chamferPath(ctx, x, y, w, h, c) {
    ctx.beginPath();
    ctx.moveTo(x + c, y);
    ctx.lineTo(x + w - c, y);
    ctx.lineTo(x + w, y + c);
    ctx.lineTo(x + w, y + h - c);
    ctx.lineTo(x + w - c, y + h);
    ctx.lineTo(x + c, y + h);
    ctx.lineTo(x, y + h - c);
    ctx.lineTo(x, y + c);
    ctx.closePath();
  }

  function drawDiamond(ctx, cx, cy, rx, ry, fillStyle) {
    ctx.fillStyle = fillStyle;
    ctx.beginPath();
    ctx.moveTo(cx, cy - ry);
    ctx.lineTo(cx + rx, cy);
    ctx.lineTo(cx, cy + ry);
    ctx.lineTo(cx - rx, cy);
    ctx.closePath();
    ctx.fill();
  }

  function drawHextechHUD() {
    if (state.phase === "title" || state.phase === "intro") return;

    const lvl = currentLevel();
    const deck = lvl.deck;

    ctx.save();

    // 1. Top-Left Worlds Champion Deck Chassis
    const dx = 20, dy = 10, dw = 544, dh = 112;
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.65)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    const chassisGrad = ctx.createLinearGradient(0, dy, 0, dy + dh);
    chassisGrad.addColorStop(0, "rgba(9, 19, 36, 0.94)");
    chassisGrad.addColorStop(1, "rgba(5, 10, 20, 0.96)");
    ctx.fillStyle = chassisGrad;
    chamferPath(ctx, dx, dy, dw, dh, 11);
    ctx.fill();
    ctx.restore();

    const goldStroke = ctx.createLinearGradient(dx, dy, dx + dw, dy + dh);
    goldStroke.addColorStop(0, "#f0e6d2");
    goldStroke.addColorStop(0.45, "#c8aa6e");
    goldStroke.addColorStop(1, "#785a28");
    ctx.strokeStyle = goldStroke;
    ctx.lineWidth = 2.2;
    chamferPath(ctx, dx, dy, dw, dh, 11);
    ctx.stroke();

    ctx.strokeStyle = "rgba(200, 170, 110, 0.24)";
    ctx.lineWidth = 1;
    chamferPath(ctx, dx + 5, dy + 5, dw - 10, dh - 10, 8);
    ctx.stroke();

    drawDiamond(ctx, dx + dw * 0.5, dy, 6, 4, "#f0e6d2");
    drawDiamond(ctx, dx + dw * 0.5, dy + dh, 6, 4, "#c8aa6e");

    // Left Summoner's Cup Vault
    const vx = 30, vy = 17, vw = 94, vh = 98;
    const vaultGrad = ctx.createRadialGradient(vx + vw * 0.5, vy + 38, 4, vx + vw * 0.5, vy + 38, 52);
    vaultGrad.addColorStop(0, "rgba(18, 92, 182, 0.42)");
    vaultGrad.addColorStop(1, "rgba(4, 8, 16, 0.92)");
    ctx.fillStyle = vaultGrad;
    chamferPath(ctx, vx, vy, vw, vh, 7);
    ctx.fill();
    ctx.strokeStyle = "rgba(200, 170, 110, 0.55)";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    if (images.trophy) {
      ctx.drawImage(images.trophy, vx + 26, vy + 5, 42, 62);
    }

    ctx.strokeStyle = "rgba(200, 170, 110, 0.48)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(vx + 8, vy + 71);
    ctx.lineTo(vx + vw - 8, vy + 71);
    ctx.stroke();

    ctx.fillStyle = "#f0e6d2";
    ctx.font = '800 18px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(String(state.trophies), vx + vw * 0.5, vy + 91);

    ctx.strokeStyle = "rgba(200, 170, 110, 0.35)";
    ctx.beginPath();
    ctx.moveTo(131, dy + 14);
    ctx.lineTo(131, dy + dh - 14);
    ctx.stroke();

    // 5 Champion Deck Slots
    for (let s = 0; s < 5; s++) {
      const slotRect = getSeedSlotRect(s);
      ctx.fillStyle = "rgba(4, 8, 16, 0.88)";
      chamferPath(ctx, slotRect.x, slotRect.y, slotRect.w, slotRect.h, 6);
      ctx.fill();
      ctx.strokeStyle = "rgba(120, 90, 40, 0.48)";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      const heroId = deck[s];
      if (!heroId) {
        if (images.worlds_mark) {
          ctx.save();
          ctx.globalAlpha = 0.13;
          ctx.drawImage(images.worlds_mark, slotRect.x + 18, slotRect.y + 27, 40, 42);
          ctx.restore();
        }
        continue;
      }

      const def = HERO_DEFS[heroId];
      const cardImg = images[def.cardKey];
      const cdLeft = state.cardCooldowns[heroId] || 0;
      const canUse = state.trophies >= def.cost && cdLeft <= 0;

      if (cardImg) {
        ctx.save();
        if (!canUse) ctx.filter = "brightness(0.58) saturate(0.55)";
        ctx.drawImage(cardImg, slotRect.x, slotRect.y, slotRect.w, slotRect.h);
        ctx.restore();
      }

      ctx.fillStyle = state.trophies >= def.cost ? "#f0e6d2" : "#e84057";
      ctx.font = '800 13.5px "Segoe UI", Arial, sans-serif';
      ctx.textAlign = "left";
      ctx.fillText(String(def.cost), slotRect.x + 34, slotRect.y + 90);

      if (cdLeft > 0) {
        const r = cdLeft / def.cdMax;
        const ch = slotRect.h * r;
        ctx.fillStyle = "rgba(4, 10, 22, 0.72)";
        ctx.fillRect(slotRect.x + 2, slotRect.y + 2, slotRect.w - 4, ch);
        ctx.strokeStyle = "#0ac8b9";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(slotRect.x + 3, slotRect.y + ch);
        ctx.lineTo(slotRect.x + slotRect.w - 3, slotRect.y + ch);
        ctx.stroke();
      }

      if (state.selectedTool === heroId) {
        ctx.save();
        ctx.shadowColor = "#0ac8b9";
        ctx.shadowBlur = 12;
        ctx.strokeStyle = "#0ac8b9";
        ctx.lineWidth = 2.4;
        chamferPath(ctx, slotRect.x, slotRect.y, slotRect.w, slotRect.h, 6);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 2. Hextech Shovel Module
    const shHover = inRect(state.mouseX, state.mouseY, UI_SHOVEL);
    const shActive = state.selectedTool === "shovel";
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.55)";
    ctx.shadowBlur = 14;
    ctx.fillStyle = shActive
      ? "rgba(12, 42, 54, 0.95)"
      : shHover
        ? "rgba(14, 26, 46, 0.95)"
        : "rgba(8, 16, 30, 0.93)";
    chamferPath(ctx, UI_SHOVEL.x, UI_SHOVEL.y, UI_SHOVEL.w, UI_SHOVEL.h, 9);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = shActive ? "#0ac8b9" : "#c8aa6e";
    ctx.lineWidth = shActive ? 2.4 : 1.8;
    chamferPath(ctx, UI_SHOVEL.x, UI_SHOVEL.y, UI_SHOVEL.w, UI_SHOVEL.h, 9);
    ctx.stroke();

    if (!shActive) {
      drawHextechSpade(ctx, UI_SHOVEL.x + UI_SHOVEL.w * 0.5, UI_SHOVEL.y + UI_SHOVEL.h * 0.5, 1.0);
    }

    // 3. Top-Right Worlds Menu Button
    const menuHover = inRect(state.mouseX, state.mouseY, UI_MENU_BTN);
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.55)";
    ctx.shadowBlur = 12;
    ctx.fillStyle = menuHover ? "rgba(16, 30, 52, 0.96)" : "rgba(8, 16, 30, 0.92)";
    chamferPath(ctx, UI_MENU_BTN.x, UI_MENU_BTN.y, UI_MENU_BTN.w, UI_MENU_BTN.h, 9);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = menuHover ? "#f0e6d2" : "#c8aa6e";
    ctx.lineWidth = 1.8;
    chamferPath(ctx, UI_MENU_BTN.x, UI_MENU_BTN.y, UI_MENU_BTN.w, UI_MENU_BTN.h, 9);
    ctx.stroke();

    if (images.worlds_mark) {
      ctx.drawImage(images.worlds_mark, UI_MENU_BTN.x + 18, UI_MENU_BTN.y + 9, 22, 24);
    }
    ctx.fillStyle = "#f0e6d2";
    ctx.font = '800 15px "Microsoft YaHei", sans-serif';
    ctx.textAlign = "left";
    ctx.fillText("战术菜单", UI_MENU_BTN.x + 47, UI_MENU_BTN.y + 27);

    // 4. Bottom-Right Worlds Wave Progress Gauge
    if (state.firstZombieSpawned) {
      const prog = Math.min(1, state.spawnedIndex / lvl.waves.length);
      const px = 1015, py = 678, pw = 338, ph = 36;

      ctx.save();
      ctx.fillStyle = "rgba(6, 12, 24, 0.9)";
      chamferPath(ctx, px, py, pw, ph, 8);
      ctx.fill();
      ctx.strokeStyle = "rgba(200, 170, 110, 0.75)";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      if (images.worlds_mark) {
        ctx.drawImage(images.worlds_mark, px + 11, py + 7, 20, 22);
      }
      ctx.fillStyle = "#c8aa6e";
      ctx.font = '800 12.5px "Segoe UI", "Microsoft YaHei", sans-serif';
      ctx.textAlign = "left";
      ctx.fillText(`STAGE ${lvl.id}`, px + 36, py + 23);

      const barX = px + 118, barY = py + 12, barW = 204, barH = 12;
      ctx.fillStyle = "#040811";
      chamferPath(ctx, barX, barY, barW, barH, 3);
      ctx.fill();
      ctx.strokeStyle = "rgba(200, 170, 110, 0.42)";
      ctx.lineWidth = 1;
      ctx.stroke();

      const fw = Math.max(0, (barW - 4) * prog);
      if (fw > 0) {
        const barGrad = ctx.createLinearGradient(barX + barW - fw, 0, barX + barW, 0);
        barGrad.addColorStop(0, "#0ac8b9");
        barGrad.addColorStop(1, "#1258a8");
        ctx.fillStyle = barGrad;
        ctx.fillRect(barX + barW - 2 - fw, barY + 2, fw, barH - 4);
      }

      const flagLift = prog >= 0.6 ? 5 : 0;
      ctx.strokeStyle = "#f0e6d2";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(barX + 12, barY + 10);
      ctx.lineTo(barX + 12, barY - 12 - flagLift);
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(barX + 13, barY - 12 - flagLift, 17, 11);
      ctx.fillStyle = "#09101d";
      ctx.font = "900 8px Arial";
      ctx.textAlign = "center";
      ctx.fillText("IG", barX + 21.5, barY - 3.5 - flagLift);

      if (images.zombie_head) {
        const hx = barX + barW - 2 - fw;
        ctx.drawImage(images.zombie_head, hx - 12, barY - 7, 24, 24);
      }
      ctx.restore();
    }

    // 5. Center Broadcast Banners
    if (state.phase === "readyset") {
      const labels = ["防线就绪", "部署选手", "全军出击"];
      const sub = ["PREPARE DEFENSES", "DEPLOY CHAMPIONS", "DEFEND THE CUP"];
      drawHextechBanner(
        ctx,
        labels[state.readyStep] || "",
        sub[state.readyStep] || "",
        state.readyStep === 2 ? "#0ac8b9" : "#c8aa6e"
      );
    } else if (state.hugeWaveBannerTimer > 0) {
      drawHextechBanner(
        ctx,
        "一大波姜丝即将来袭",
        "FINAL WAVE APPROACHING · IG FLAGSHIP & MORDEKAISER",
        "#e84057"
      );
    }

    // 6. Cursor Follower
    if (state.phase === "playing" && state.selectedTool) {
      ctx.save();
      ctx.globalAlpha = 0.9;
      const heroDef = HERO_DEFS[state.selectedTool];
      if (heroDef && images[heroDef.spriteKey]) {
        const w = heroDef.id === "uzi" ? 84 : 96;
        const h = heroDef.id === "uzi" ? 120 : 98;
        ctx.drawImage(images[heroDef.spriteKey], state.mouseX - w * 0.5, state.mouseY - h * 0.58, w, h);
      } else if (state.selectedTool === "shovel") {
        drawHextechSpade(ctx, state.mouseX, state.mouseY, 1.25);
      }
      ctx.restore();
    }

    ctx.restore();
  }

  function drawHextechBanner(ctx, mainText, subText, accentColor) {
    ctx.save();
    const cy = canvas.height * 0.48;
    const bw = 760, bh = 96;
    const bx = (canvas.width - bw) * 0.5;
    const by = cy - bh * 0.5;

    const ribGrad = ctx.createLinearGradient(bx, 0, bx + bw, 0);
    ribGrad.addColorStop(0, "rgba(6, 12, 24, 0)");
    ribGrad.addColorStop(0.18, "rgba(6, 12, 24, 0.92)");
    ribGrad.addColorStop(0.5, "rgba(10, 20, 38, 0.96)");
    ribGrad.addColorStop(0.82, "rgba(6, 12, 24, 0.92)");
    ribGrad.addColorStop(1, "rgba(6, 12, 24, 0)");
    ctx.fillStyle = ribGrad;
    ctx.fillRect(bx, by, bw, bh);

    const lineGrad = ctx.createLinearGradient(bx + 40, 0, bx + bw - 40, 0);
    lineGrad.addColorStop(0, "rgba(200, 170, 110, 0)");
    lineGrad.addColorStop(0.5, accentColor);
    lineGrad.addColorStop(1, "rgba(200, 170, 110, 0)");
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx + 40, by);
    ctx.lineTo(bx + bw - 40, by);
    ctx.moveTo(bx + 40, by + bh);
    ctx.lineTo(bx + bw - 40, by + bh);
    ctx.stroke();

    drawDiamond(ctx, canvas.width * 0.5, by, 7, 4, "#f0e6d2");
    drawDiamond(ctx, canvas.width * 0.5, by + bh, 7, 4, accentColor);

    if (images.worlds_mark) {
      ctx.save();
      ctx.globalAlpha = 0.16;
      ctx.drawImage(images.worlds_mark, canvas.width * 0.5 - 38, cy - 40, 76, 80);
      ctx.restore();
    }

    ctx.textAlign = "center";
    ctx.fillStyle = accentColor;
    ctx.font = '700 11px "Segoe UI", sans-serif';
    ctx.fillText(subText, canvas.width * 0.5, by + 25);

    ctx.fillStyle = "#f0e6d2";
    ctx.shadowColor = "rgba(0, 0, 0, 0.85)";
    ctx.shadowBlur = 10;
    ctx.font = '900 38px "Microsoft YaHei", sans-serif';
    ctx.fillText(mainText, canvas.width * 0.5, by + 70);

    ctx.restore();
  }

  function drawHextechSpade(ctx, x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.rotate(-0.55);

    ctx.strokeStyle = "#c8aa6e";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(0, 6);
    ctx.moveTo(-6, -20);
    ctx.lineTo(6, -20);
    ctx.stroke();

    const bladeGrad = ctx.createLinearGradient(-10, 4, 10, 24);
    bladeGrad.addColorStop(0, "#f0e6d2");
    bladeGrad.addColorStop(0.5, "#94a9b8");
    bladeGrad.addColorStop(1, "#455a64");
    ctx.fillStyle = bladeGrad;
    ctx.strokeStyle = "#c8aa6e";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-10, 4);
    ctx.lineTo(10, 4);
    ctx.lineTo(8, 17);
    ctx.lineTo(0, 24);
    ctx.lineTo(-8, 17);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    drawDiamond(ctx, 0, 9, 3.5, 4.5, "#0ac8b9");
    ctx.restore();
  }

  function render() {
    ctx.save();
    if (state.shakeTime > 0) {
      ctx.translate(
        (Math.random() - 0.5) * 2 * state.shakeMag,
        (Math.random() - 0.5) * 2 * state.shakeMag
      );
    }

    drawStageBackground();
    drawMordekaiserEClaws();
    drawMowers();
    drawPlants();
    drawZombies();
    drawProjectiles();
    drawParticles();
    drawTrophies();
    drawHextechHUD();

    ctx.restore();
  }

  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
