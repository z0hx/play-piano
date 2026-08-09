(() => {
  "use strict";

  // 鍵盤は C4〜F5 の1.5オクターブ。白鍵11個なので、横画面のスマホでも
  // 1鍵あたり50px前後を確保できる。収録曲はすべてこの範囲に収めている。
  const LOW_MIDI = 60; // C4
  const WHITE_MIDI = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77]; // C4〜F5 の白鍵
  // after は「左どなりの白鍵が何番目か」
  const BLACK_KEYS = [
    { midi: 61, after: 0 }, { midi: 63, after: 1 },
    { midi: 66, after: 3 }, { midi: 68, after: 4 }, { midi: 70, after: 5 },
    { midi: 73, after: 7 }, { midi: 75, after: 8 },
  ];

  const PC_NAME = ["ド", "ド♯", "レ", "レ♯", "ミ", "ファ", "ファ♯", "ソ", "ソ♯", "ラ", "ラ♯", "シ"];
  const PC_LETTER = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6]; // 音符の高さ(ドレミの段)
  const PC_SHARP = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0];
  const LETTER_SEMITONE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

  // ---- 曲 ---------------------------------------------------------------
  // すべて作者不詳・著作権の切れた童謡/民謡/賛美歌。単音メロディー。
  // 表記は「音名オクターブ/長さ(拍)」。長さの既定は1拍(4分音符)、"|" は読み飛ばす。
  // 拍子は既定で4/4。3拍子の曲は beatsPerBar、弱起の曲は pickup(弱起の拍数)を書く。
  const SONGS = [
    {
      id: "kaeru", title: "かえるのうた", level: 1,
      // 「グヮッ」の休符はこのアプリでは表せないので、4分音符+4分休符のかわりに
      // 2分音符にして、音の間隔が同じに見えるようにしている。
      score: "C4 D4 E4 F4 | E4 D4 C4/2 " +          // かえるの うたが
             "| E4 F4 G4 A4 | G4 F4 E4/2 " +        // きこえて くるよ
             "| C4/2 C4/2 | C4/2 C4/2 " +           // グヮ グヮ グヮ グヮ
             "| C4/0.5 C4/0.5 D4/0.5 D4/0.5 E4/0.5 E4/0.5 F4/0.5 F4/0.5 " + // ゲロゲロゲロゲロ
             "| E4 D4 C4/2",                        // グヮ グヮ グヮ
    },
    {
      id: "mary", title: "メリーさんのひつじ", level: 1,
      score: "E4 D4 C4 D4 | E4 E4 E4/2 | D4 D4 D4/2 | E4 G4 G4/2 " +
             "| E4 D4 C4 D4 | E4 E4 E4 E4 | D4 D4 E4 D4 | C4/4",
    },
    {
      id: "chocho", title: "ちょうちょう", level: 2,
      score: "G4 E4 E4/2 | F4 D4 D4/2 | C4 D4 E4 F4 | G4 G4 G4/2 " +
             "| G4 E4 E4/2 | F4 D4 D4/2 | C4 E4 G4 G4 | E4/4",
    },
    {
      id: "kirakira", title: "きらきら星", level: 2,
      score: "C4 C4 G4 G4 | A4 A4 G4/2 | F4 F4 E4 E4 | D4 D4 C4/2 " +
             "| G4 G4 F4 F4 | E4 E4 D4/2 | G4 G4 F4 F4 | E4 E4 D4/2 " +
             "| C4 C4 G4 G4 | A4 A4 G4/2 | F4 F4 E4 E4 | D4 D4 C4/2",
    },
    {
      id: "london", title: "ロンドン橋", level: 3,
      score: "G4 A4 G4 F4 | E4 F4 G4/2 | D4 E4 F4/2 | E4 F4 G4/2 " +
             "| G4 A4 G4 F4 | E4 F4 G4/2 | D4/2 G4/2 | E4/2 C4/2",
    },
    {
      id: "tulip", title: "チューリップ", level: 3,
      score: "C4 D4 E4/2 | C4 D4 E4/2 | G4 E4 D4 C4 | D4 E4 D4/2 " +
             "| C4 D4 E4/2 | C4 D4 E4/2 | G4 E4 D4 C4 | D4 E4 C4/2 " +
             "| G4 G4 E4 G4 | A4 A4 G4/2 | E4 E4 D4 D4 | C4/4",
    },
    {
      id: "jingle", title: "ジングルベル", level: 4,
      score: "E4 E4 E4/2 | E4 E4 E4/2 | E4 G4 C4 D4 | E4/4 " +
             "| F4 F4 F4 F4 | F4 E4 E4 E4 | E4 D4 D4 E4 | D4/2 G4/2",
    },
    {
      // The First Noel(イギリスの伝承クリスマスキャロル)。日本語では賛美歌の
      // 「まきびと ひつじを」。原曲はニ長調だが、鍵盤に収まるようハ長調にした。
      // 3拍子で、1拍の弱起(アウフタクト)から始まる。旋律はほぼ音階の上り下りで、
      // 最後は主音ではなく第3音(ミ)で終わるのがこの曲の特徴。
      id: "noel", title: "ファースト・ノエル", level: 4,
      beatsPerBar: 3, pickup: 1,
      score: "E4 " +                                 // The
             "| D4 C4 D4 | E4 F4 G4 | A4 B4/2 " +    // first No-el the an-gel did say
             "| C5 B4 A4 | G4 A4 B4 " +              // Was to cer-tain poor shep-
             "| C5 B4 A4 | G4 F4/2 | E4/3",          // -herds in fields as they lay
    },
    {
      id: "ode", title: "よろこびのうた", level: 4,
      score: "E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | E4/1.5 D4/0.5 D4/2 " +
             "| E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | D4/1.5 C4/0.5 C4/2",
    },
  ];

  const BEATS_PER_BAR = 4;

  function parseScore(src) {
    const notes = [];
    let beat = 0;
    src.split(/\s+/).forEach((token) => {
      if (!token || token === "|") return;
      const m = /^([A-G])(#?)(-?\d)(?:\/([\d.]+))?$/.exec(token);
      if (!m) return;
      const midi = (Number(m[3]) + 1) * 12 + LETTER_SEMITONE[m[1]] + (m[2] ? 1 : 0);
      const dur = m[4] ? Number(m[4]) : 1;
      notes.push({ midi: midi, dur: dur, beat: beat });
      beat += dur;
    });
    return notes;
  }

  SONGS.forEach((song) => { song.notes = parseScore(song.score); });

  // ---- 要素 -------------------------------------------------------------
  const appEl = document.getElementById("app");
  const staffArea = document.getElementById("staffArea");
  const staffSvg = document.getElementById("staff");
  const songTitle = document.getElementById("songTitle");
  const keyboardEl = document.getElementById("keyboard");
  const songBtn = document.getElementById("songBtn");
  const songPanel = document.getElementById("songPanel");
  const songList = document.getElementById("songList");
  const parentCorner = document.getElementById("parentCorner");
  const settingsPanel = document.getElementById("settingsPanel");
  const noteNameToggle = document.getElementById("noteNameToggle");
  const guideToggle = document.getElementById("guideToggle");
  const backGuardToggle = document.getElementById("backGuardToggle");
  const clearOverlay = document.getElementById("clearOverlay");
  const installHint = document.getElementById("installHint");

  const SVG_NS = "http://www.w3.org/2000/svg";

  // ---- 設定 -------------------------------------------------------------
  let prefs = { noteNames: true, guide: true, backGuard: true, installDismissed: false };
  try {
    prefs = Object.assign(prefs, JSON.parse(localStorage.getItem("play-piano-prefs") || "{}"));
  } catch (e) { /* localStorage が使えない環境では既定値のまま動かす */ }

  function savePrefs() {
    try { localStorage.setItem("play-piano-prefs", JSON.stringify(prefs)); } catch (e) {}
  }

  noteNameToggle.checked = prefs.noteNames;
  guideToggle.checked = prefs.guide;
  backGuardToggle.checked = prefs.backGuard;

  // ---- 音 ---------------------------------------------------------------
  // iOS の Web Audio は制約が多いので、以下に対処している:
  //  1. AudioContext はユーザー操作の中で作る。さらに最初の1回だけ無音バッファを
  //     鳴らさないとロックが解けないことがある
  //  2. resume() は非同期。suspended のまま組み立てると、実際に再開した頃には
  //     エンベロープの時刻が過ぎていて無音になる
  //  3. 消音(サイレント)スイッチが入っていると鳴らない
  //     → audioSession を "playback" にして回避する (iOS 16.4+)
  //  4. バックグラウンドから戻ると suspended のままのことがある
  let audioCtx = null;
  let audioBus = null;
  let audioUnlocked = false;

  function ensureAudio() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
      try {
        if (navigator.audioSession) navigator.audioSession.type = "playback";
      } catch (e) { /* 一部環境では代入できないことがある */ }
      // 和音や連打で歪まないよう、まとめてコンプレッサーを通す
      audioBus = audioCtx.createDynamicsCompressor();
      audioBus.threshold.value = -18;
      audioBus.ratio.value = 6;
      audioBus.connect(audioCtx.destination);
    }
    if (audioCtx.state === "suspended") resumeAudio();
    return audioCtx;
  }

  function resumeAudio() {
    if (!audioCtx) return null;
    try {
      const p = audioCtx.resume();
      return p && typeof p.then === "function" ? p : Promise.resolve();
    } catch (e) {
      return null;
    }
  }

  function unlockAudio() {
    if (audioUnlocked) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    audioUnlocked = true;
    try {
      const src = ctx.createBufferSource();
      src.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
      src.connect(ctx.destination);
      src.start(0);
    } catch (e) { /* 鳴らせなくても playNote 側で再試行される */ }
  }

  ["pointerdown", "touchend", "click"].forEach((type) => {
    document.addEventListener(type, unlockAudio, { once: true, passive: true, capture: true });
  });

  function midiToFreq(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }

  // 倍音を3つ重ねて、立ち上がりが速く減衰していくピアノ風の音を作る
  const PARTIALS = [
    { ratio: 1, type: "sine", gain: 1.0, decay: 2.4 },
    { ratio: 2, type: "sine", gain: 0.30, decay: 1.2 },
    { ratio: 3, type: "triangle", gain: 0.10, decay: 0.6 },
  ];

  function emitNote(ctx, midi, level) {
    const freq = midiToFreq(midi);
    // 高い音ほど短く響かせる
    const decayScale = 1 - (midi - LOW_MIDI) / 40;
    const master = ctx.createGain();
    master.connect(audioBus || ctx.destination);
    const voices = PARTIALS.map((p) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = p.type;
      osc.frequency.value = freq * p.ratio;
      osc.connect(gain).connect(master);
      return { osc: osc, gain: gain, spec: p };
    });
    // 時刻はノードを作ったあとに読む。1音目はノード生成に数十msかかることがあり、
    // 先に読んだ時刻だとエンベロープが過去になって無音のまま終わってしまう
    const now = ctx.currentTime;
    master.gain.setValueAtTime(level, now);
    let longest = 0;
    voices.forEach((v) => {
      const decay = Math.max(0.25, v.spec.decay * decayScale);
      longest = Math.max(longest, decay);
      v.gain.gain.setValueAtTime(0.0001, now);
      v.gain.gain.exponentialRampToValueAtTime(v.spec.gain, now + 0.006);
      v.gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);
      v.osc.start(now);
      v.osc.stop(now + decay + 0.05);
    });
    setTimeout(() => { try { master.disconnect(); } catch (e) {} }, (longest + 0.3) * 1000);
  }

  function playNote(midi, level) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const vol = level === undefined ? 0.22 : level;
    if (ctx.state === "running") {
      emitNote(ctx, midi, vol);
      return;
    }
    const p = resumeAudio();
    if (!p) return;
    p.then(() => {
      if (ctx.state === "running") emitNote(ctx, midi, vol);
    }).catch(() => {});
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && audioCtx && audioCtx.state === "suspended") resumeAudio();
  });

  // ---- 鍵盤 -------------------------------------------------------------
  const keyEls = new Map(); // midi -> element

  function buildKeyboard() {
    keyboardEl.textContent = "";
    keyEls.clear();

    WHITE_MIDI.forEach((midi, i) => {
      const el = document.createElement("div");
      el.className = "key white";
      el.dataset.midi = String(midi);
      el.dataset.index = String(i);
      const label = document.createElement("span");
      label.className = "keyLabel";
      label.textContent = PC_NAME[midi % 12];
      el.appendChild(label);
      keyboardEl.appendChild(el);
      keyEls.set(midi, el);
    });

    BLACK_KEYS.forEach((b) => {
      const el = document.createElement("div");
      el.className = "key black";
      el.dataset.midi = String(b.midi);
      el.dataset.after = String(b.after);
      keyboardEl.appendChild(el);
      keyEls.set(b.midi, el);
    });

    layoutKeyboard();
  }

  const KEY_PADDING = 6;
  // 白鍵の幅の上限。タブレットや PC のように横に広い画面で、1鍵が
  // 手のひらより大きくなってしまうのを防ぐ(超えたぶんは左右の余白になる)
  const MAX_WHITE_W = 132;
  // 白鍵の縦横比。実際のピアノに近い比率。横画面では画面の半分で頭打ちになるので、
  // これが効くのは縦向きのタブレットのような縦に長い画面。
  const KEY_ASPECT = 6;
  const MIN_KB_H = 120;

  function whiteKeyWidth(boxW) {
    return Math.min((boxW - KEY_PADDING * 2) / WHITE_MIDI.length, MAX_WHITE_W);
  }

  // 鍵盤の高さを先に決めて、五線譜は残りを使う。画面の縦横比に関係なく
  // 鍵盤が押しやすい形になり、縦長のタブレットでも画面外にはみ出さない。
  function updateSplit() {
    // #app のパディングはノッチ避けなので、鍵盤が実際に使える内側で測る
    const cs = getComputedStyle(appEl);
    const w = appEl.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const h = appEl.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    if (!(w > 0) || !(h > 0)) return;
    const wanted = Math.max(MIN_KB_H, whiteKeyWidth(w) * KEY_ASPECT);
    // 五線譜のぶんを必ず残す
    const kbH = Math.round(Math.min(wanted, h * 0.5));
    document.documentElement.style.setProperty("--kbH", kbH + "px");
  }

  function layoutKeyboard() {
    updateSplit();
    const rect = keyboardEl.getBoundingClientRect();
    const padding = KEY_PADDING;
    const usableW = rect.width - padding * 2;
    const usableH = rect.height - padding;
    if (usableW <= 0 || usableH <= 0) return;
    const whiteW = whiteKeyWidth(rect.width);
    const blackW = whiteW * 0.6;
    const gap = Math.max(1, Math.round(whiteW * 0.03));
    // 幅の上限で余ったぶんは左右に振り分けて中央に置く
    const originX = padding + (usableW - whiteW * WHITE_MIDI.length) / 2;

    document.documentElement.style.setProperty(
      "--keyFont", Math.round(Math.max(11, Math.min(whiteW * 0.24, 30))) + "px"
    );

    keyEls.forEach((el, midi) => {
      if (el.classList.contains("white")) {
        const i = Number(el.dataset.index);
        el.style.left = (originX + i * whiteW + gap / 2) + "px";
        el.style.width = (whiteW - gap) + "px";
        el.style.height = usableH + "px";
      } else {
        const after = Number(el.dataset.after);
        el.style.left = (originX + (after + 1) * whiteW - blackW / 2) + "px";
        el.style.width = blackW + "px";
        el.style.height = (usableH * 0.62) + "px";
      }
    });
  }

  // 押している指ごとに、いまどの鍵盤にいるかを覚えておく(鍵盤を滑らせても鳴らすため)
  const activePointers = new Map();

  function keyFromEvent(e) {
    const el = e.target.closest ? e.target.closest(".key") : null;
    return el && keyEls.has(Number(el.dataset.midi)) ? el : null;
  }

  function setPressed(el, on) {
    if (!el) return;
    el.classList.toggle("pressed", on);
  }

  function pressKey(el) {
    const midi = Number(el.dataset.midi);
    setPressed(el, true);
    playNote(midi);
    handleNotePlayed(midi, el);
  }

  keyboardEl.addEventListener("pointerdown", (e) => {
    const el = keyFromEvent(e);
    if (!el) return;
    e.preventDefault();
    // タッチは既定で暗黙のポインタキャプチャが働き、指を滑らせても
    // 別の鍵盤に移らない。解除して pointermove で追えるようにする
    if (e.target.releasePointerCapture) {
      try { e.target.releasePointerCapture(e.pointerId); } catch (err) {}
    }
    activePointers.set(e.pointerId, el);
    pressKey(el);
  });

  keyboardEl.addEventListener("pointermove", (e) => {
    if (!activePointers.has(e.pointerId)) return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const key = el && el.closest ? el.closest(".key") : null;
    const prev = activePointers.get(e.pointerId);
    if (key === prev) return;
    if (prev && !isKeyHeldByOther(prev, e.pointerId)) setPressed(prev, false);
    if (key && keyEls.has(Number(key.dataset.midi))) {
      activePointers.set(e.pointerId, key);
      pressKey(key);
    } else {
      activePointers.set(e.pointerId, null);
    }
  });

  function isKeyHeldByOther(el, pointerId) {
    let held = false;
    activePointers.forEach((k, id) => { if (k === el && id !== pointerId) held = true; });
    return held;
  }

  function releasePointer(e) {
    const el = activePointers.get(e.pointerId);
    activePointers.delete(e.pointerId);
    if (el && !isKeyHeldByOther(el, e.pointerId)) setPressed(el, false);
  }

  ["pointerup", "pointercancel", "pointerleave"].forEach((type) => {
    keyboardEl.addEventListener(type, releasePointer);
  });
  window.addEventListener("blur", () => {
    activePointers.forEach((el) => setPressed(el, false));
    activePointers.clear();
  });

  // ---- 五線譜 -----------------------------------------------------------
  // 音符は五線の上に「楽譜の座標」で置き、いま弾く音符が固定位置(playhead)に
  // 来るようにグループ全体を左へずらす。次の音の位置が常に同じなので目が迷わない。
  let geom = { w: 0, h: 0, space: 12, staffTop: 0, playheadX: 100, pxPerBeat: 40, clefW: 60 };
  let scrollGroup = null;
  let noteEls = [];

  function layoutStaff() {
    const rect = staffArea.getBoundingClientRect();
    geom.w = rect.width;
    geom.h = rect.height;
    // 縦は「五線の上の余白2.3 + 五線4 + 下の加線とドレミの行3.5」で約9.8間ぶん使う。
    // タブレットでは縦に余裕があるので、こんどは横幅で頭打ちにする
    // (間隔を広げすぎると、先の音符が画面に入りきらなくなるため)
    geom.space = Math.max(7, Math.min(geom.h / 9.8, geom.w / 20, 46));
    geom.staffTop = (geom.h - geom.space * 9.8) / 2 + geom.space * 2.3;
    geom.clefW = geom.space * 4.2;
    geom.pxPerBeat = geom.space * 2.8;
    geom.playheadX = Math.max(geom.clefW + geom.space * 1.5, geom.w * 0.3);
  }

  function el(name, attrs, cls) {
    const node = document.createElementNS(SVG_NS, name);
    if (cls) node.setAttribute("class", cls);
    for (const k in attrs) node.setAttribute(k, attrs[k]);
    return node;
  }

  // ト音記号。線を1本の曲線でなぞる形にして、フォントに依存しないようにしている
  function clefPath(cx, gLineY, space) {
    const p = (x, y) => (cx + x * space).toFixed(2) + " " + (gLineY + y * space).toFixed(2);
    return [
      "M " + p(0.28, -3.75),
      "L " + p(0.28, 2.85),
      "C " + p(0.28, 3.55) + " " + p(-0.32, 3.82) + " " + p(-0.72, 3.40),
      "M " + p(0.05, -3.85),
      "C " + p(1.05, -3.00) + " " + p(1.20, -2.05) + " " + p(0.35, -1.20),
      "C " + p(-0.60, -0.30) + " " + p(-1.55, 0.30) + " " + p(-1.55, 1.20),
      "C " + p(-1.55, 2.10) + " " + p(-0.70, 2.60) + " " + p(0.12, 2.38),
      "C " + p(0.95, 2.16) + " " + p(1.38, 1.40) + " " + p(1.05, 0.72),
      "C " + p(0.74, 0.06) + " " + p(-0.06, -0.22) + " " + p(-0.66, 0.16),
      "C " + p(-1.18, 0.48) + " " + p(-1.16, 1.10) + " " + p(-0.58, 1.24),
    ].join(" ");
  }

  // 音符の高さ。ミ4(五線の一番下の線)を基準に、ドレミの段で半間ずつ動かす
  function diatonicOf(midi) {
    const octave = Math.floor(midi / 12) - 1;
    return octave * 7 + PC_LETTER[midi % 12];
  }
  const TOP_LINE_DIATONIC = diatonicOf(77); // ファ5 = 五線の一番上の線

  function noteY(midi) {
    return geom.staffTop + (TOP_LINE_DIATONIC - diatonicOf(midi)) * geom.space / 2;
  }

  // 音の長さに比例して並べるが、8分音符が続くと符頭が重なるので下限を設ける。
  // 加線(ド4)が続くときに線どうしがつながって1本に見えないよう、
  // 加線の幅(左右に space*0.95 = 間隔 space*1.9)より広くとる。
  // pxPerBeat = space*2.8 なので 0.8拍 = space*2.24 で足りる。
  // 1拍以上の音符には影響しない。
  // 小節線の位置も同じ座標系で数える。
  const MIN_NOTE_GAP = 0.8;

  // meter は { beatsPerBar, pickup }。省略時は4/4・弱起なし。
  function layoutNotes(notes, meter) {
    const perBar = (meter && meter.beatsPerBar) || BEATS_PER_BAR;
    const pickup = (meter && meter.pickup) || 0;
    const bars = [];
    let x = 0;
    let beats = 0;
    notes.forEach((note) => {
      // 弱起の分だけずらして数えるので、最初の小節線は弱起の直後に来る
      if (beats > 0 && (beats - pickup) % perBar === 0) bars.push(x - MIN_NOTE_GAP * 0.68);
      note.x = x;
      x += Math.max(note.dur, MIN_NOTE_GAP);
      beats += note.dur;
    });
    return bars;
  }

  function buildNoteNode(note, index) {
    const space = geom.space;
    const y = noteY(note.midi);
    const g = el("g", { transform: "translate(" + (note.x * geom.pxPerBeat).toFixed(2) + ",0)" }, "note");
    g.dataset.index = String(index);
    const body = el("g", {}, "noteBody");
    g.appendChild(body);

    // 加線(五線からはみ出す音。この音域ではド4だけが該当する)
    const bottomLineY = geom.staffTop + space * 4;
    for (let ly = bottomLineY + space; y >= ly - 0.1; ly += space) {
      body.appendChild(el("line", {
        x1: -space * 0.95, x2: space * 0.95, y1: ly, y2: ly, "stroke-width": Math.max(1, space * 0.09),
      }, "ledger"));
    }
    for (let ly = geom.staffTop - space; y <= ly + 0.1; ly -= space) {
      body.appendChild(el("line", {
        x1: -space * 0.95, x2: space * 0.95, y1: ly, y2: ly, "stroke-width": Math.max(1, space * 0.09),
      }, "ledger"));
    }

    const hollow = note.dur >= 2;
    const head = el("ellipse", {
      cx: 0, cy: y, rx: space * 0.62, ry: space * 0.48,
      transform: "rotate(-18 0 " + y.toFixed(2) + ")",
      "stroke-width": Math.max(1, space * 0.11),
    }, hollow ? "head hollow" : "head");
    body.appendChild(head);

    // 符幹。五線の中心より下なら上向き
    const middleY = geom.staffTop + space * 2;
    const up = y >= middleY;
    const stemX = up ? space * 0.58 : -space * 0.58;
    const stemY2 = up ? y - space * 3.3 : y + space * 3.3;
    if (note.dur < 4) {
      body.appendChild(el("line", {
        x1: stemX, y1: y - (up ? space * 0.1 : -space * 0.1), x2: stemX, y2: stemY2,
        "stroke-width": Math.max(1, space * 0.11), "stroke-linecap": "round",
      }, "stem"));
    }

    // 8分音符の旗
    if (note.dur < 1) {
      const dir = up ? 1 : -1;
      const d = "M " + stemX + " " + stemY2 +
        " c " + (space * 0.9) + " " + (space * 0.5 * dir) + " " + (space * 1.0) + " " + (space * 1.1 * dir) +
        " " + (space * 0.15) + " " + (space * 1.9 * dir) +
        " c " + (space * 0.45) + " " + (-space * 0.95 * dir) + " " + (space * 0.1) + " " + (-space * 1.25 * dir) +
        " " + (-space * 0.15) + " " + (-space * 1.9 * dir) + " z";
      body.appendChild(el("path", { d: d }, "flag"));
    }

    // 付点
    if (note.dur === 1.5 || note.dur === 3) {
      const dotY = Math.round((y - geom.staffTop) / space) * space === (y - geom.staffTop)
        ? y - space * 0.5 : y;
      body.appendChild(el("circle", { cx: space * 1.15, cy: dotY, r: space * 0.14 }, "dot"));
    }

    // シャープ(収録曲には出てこないが、じゆうにひくモード用)
    if (PC_SHARP[note.midi % 12]) {
      const acc = el("text", { x: -space * 1.5, y: y + space * 0.35, "font-size": space * 1.5 }, "acc");
      acc.textContent = "♯";
      body.appendChild(acc);
    }

    if (prefs.noteNames) {
      const nn = el("text", {
        x: 0, y: geom.staffTop + space * 7.05, "font-size": space * 1.05,
      }, "nn");
      nn.textContent = PC_NAME[note.midi % 12];
      body.appendChild(nn);
    }

    return g;
  }

  function renderStaff(notes, options) {
    layoutStaff();
    const space = geom.space;
    staffSvg.setAttribute("viewBox", "0 0 " + geom.w + " " + geom.h);
    staffSvg.textContent = "";

    const clipId = "staffClip";
    const defs = el("defs");
    const clip = el("clipPath", { id: clipId });
    clip.appendChild(el("rect", {
      x: geom.clefW, y: 0, width: Math.max(0, geom.w - geom.clefW), height: geom.h,
    }));
    defs.appendChild(clip);
    staffSvg.appendChild(defs);

    // いま弾く音の位置を示す帯。加線とドレミの行まで覆う
    staffSvg.appendChild(el("rect", {
      x: geom.playheadX - space * 1.2, y: geom.staffTop - space * 1.6,
      width: space * 2.4, height: space * 9.1, rx: space * 0.6,
    }, "playhead"));

    // 五線
    for (let i = 0; i < 5; i++) {
      const y = geom.staffTop + i * space;
      staffSvg.appendChild(el("line", {
        x1: 0, x2: geom.w, y1: y, y2: y, "stroke-width": Math.max(1, space * 0.075),
      }, "staffLine"));
    }

    // ト音記号
    staffSvg.appendChild(el("path", {
      d: clefPath(geom.space * 1.9, geom.staffTop + space * 3, space),
      "stroke-width": Math.max(1.2, space * 0.24),
    }, "clef"));

    scrollGroup = el("g", { "clip-path": "url(#" + clipId + ")" });
    staffSvg.appendChild(scrollGroup);

    const inner = el("g", {}, "scrollInner");
    scrollGroup.appendChild(inner);
    scrollGroup = inner;

    // 小節線
    const bars = layoutNotes(notes, options);
    if (options && options.barLines) {
      bars.forEach((b) => {
        const x = b * geom.pxPerBeat;
        scrollGroup.appendChild(el("line", {
          x1: x, x2: x, y1: geom.staffTop, y2: geom.staffTop + space * 4,
          "stroke-width": Math.max(1, space * 0.075),
        }, "barLine"));
      });
    }

    noteEls = notes.map((note, i) => {
      const node = buildNoteNode(note, i);
      scrollGroup.appendChild(node);
      return node;
    });
  }

  function scrollTo(layoutX, animate) {
    if (!scrollGroup) return;
    const x = geom.playheadX - layoutX * geom.pxPerBeat;
    scrollGroup.style.transition = animate ? "transform 220ms ease-out" : "none";
    scrollGroup.style.transform = "translateX(" + x.toFixed(2) + "px)";
  }

  // ---- 進行 -------------------------------------------------------------
  const state = { mode: "free", song: null, notes: [], index: 0, finished: false };
  let hintTimer = null;

  function clearHintTimer() {
    clearTimeout(hintTimer);
    hintTimer = null;
  }

  // しばらく手が止まったら、次に弾く音を小さく鳴らして教える
  function scheduleHint(delay) {
    clearHintTimer();
    if (!prefs.guide || state.mode !== "song" || state.finished) return;
    hintTimer = setTimeout(() => {
      const note = state.notes[state.index];
      if (note) playNote(note.midi, 0.10);
      scheduleHint(6000);
    }, delay);
  }

  function updateTargetKey() {
    keyEls.forEach((el) => el.classList.remove("target"));
    noteEls.forEach((node, i) => {
      node.classList.toggle("is-done", i < state.index);
      node.classList.toggle("is-current", i === state.index && !state.finished);
    });
    if (state.mode !== "song" || state.finished) return;
    const note = state.notes[state.index];
    if (!note) return;
    const key = keyEls.get(note.midi);
    if (key) key.classList.add("target");
  }

  function startSong(song) {
    state.mode = "song";
    state.song = song;
    state.notes = song.notes;
    state.index = 0;
    state.finished = false;
    songTitle.textContent = song.title;
    songTitle.hidden = false;
    renderStaff(state.notes, {
      barLines: true, beatsPerBar: song.beatsPerBar, pickup: song.pickup,
    });
    scrollTo(state.notes[0].x, false);
    updateTargetKey();
    scheduleHint(4000);
  }

  const FREE_MAX_NOTES = 40;

  function startFree() {
    state.mode = "free";
    state.song = null;
    state.notes = [];
    state.index = 0;
    state.finished = false;
    songTitle.hidden = true;
    clearHintTimer();
    renderStaff([], { barLines: false });
    scrollTo(0, false);
    updateTargetKey();
  }

  function appendFreeNote(midi) {
    const beat = state.notes.length;
    // じゆうにひくモードは全部4分音符あつかいなので、位置は並び順そのまま
    const note = { midi: midi, dur: 1, beat: beat, x: beat };
    state.notes.push(note);
    const node = buildNoteNode(note, state.notes.length - 1);
    scrollGroup.appendChild(node);
    noteEls.push(node);
    if (state.notes.length > FREE_MAX_NOTES) {
      const old = noteEls.shift();
      if (old && old.parentNode) old.parentNode.removeChild(old);
    }
    scrollTo(beat + 1, true);
  }

  function finishSong() {
    state.finished = true;
    clearHintTimer();
    updateTargetKey();
    clearOverlay.hidden = false;
    // ごほうびの音(ドミソド)
    const chord = [72, 76, 79, 84];
    chord.forEach((m, i) => setTimeout(() => playNote(m, 0.16), i * 110));
  }

  function handleNotePlayed(midi, keyEl) {
    if (state.mode === "free") {
      appendFreeNote(midi);
      return;
    }
    if (state.finished) return;
    const note = state.notes[state.index];
    if (!note) return;
    if (midi === note.midi) {
      const node = noteEls[state.index];
      if (keyEl) {
        keyEl.classList.add("correct");
        setTimeout(() => keyEl.classList.remove("correct"), 220);
      }
      state.index++;
      if (state.index >= state.notes.length) {
        finishSong();
        return;
      }
      updateTargetKey();
      scrollTo(state.notes[state.index].x, true);
      scheduleHint(5000);
    } else {
      // 間違えても進めない。叱る表現は出さず、次の音符を軽く揺らして知らせる
      const node = noteEls[state.index];
      if (node) {
        node.classList.remove("is-nudge");
        void node.getBoundingClientRect();
        node.classList.add("is-nudge");
        setTimeout(() => node.classList.remove("is-nudge"), 500);
      }
      scheduleHint(1800);
    }
  }

  // ---- 曲えらび ---------------------------------------------------------
  function buildSongList() {
    songList.textContent = "";

    const free = document.createElement("button");
    free.type = "button";
    free.className = "songItem free" + (state.mode === "free" ? " current" : "");
    free.appendChild(document.createTextNode("じゆうに ひく"));
    free.addEventListener("click", () => {
      startFree();
      songPanel.hidden = true;
    });
    songList.appendChild(free);

    SONGS.forEach((song) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "songItem" + (state.song === song ? " current" : "");
      btn.appendChild(document.createTextNode(song.title));
      const level = document.createElement("span");
      level.className = "songLevel";
      level.textContent = "★".repeat(song.level) + "☆".repeat(4 - song.level);
      btn.appendChild(level);
      btn.addEventListener("click", () => {
        startSong(song);
        songPanel.hidden = true;
        clearOverlay.hidden = true;
      });
      songList.appendChild(btn);
    });
  }

  function openSongPanel() {
    buildSongList();
    settingsPanel.hidden = true;
    songPanel.hidden = false;
  }

  songBtn.addEventListener("click", openSongPanel);
  document.getElementById("songClose").addEventListener("click", () => { songPanel.hidden = true; });

  document.getElementById("clearAgain").addEventListener("click", () => {
    clearOverlay.hidden = true;
    if (state.song) startSong(state.song);
  });
  document.getElementById("clearOther").addEventListener("click", () => {
    clearOverlay.hidden = true;
    openSongPanel();
  });

  // ---- 再レイアウト -----------------------------------------------------
  let resizeTimer = null;
  function relayout() {
    layoutKeyboard();
    const notes = state.notes.slice();
    const index = state.index;
    renderStaff(notes, { barLines: state.mode === "song" });
    updateTargetKey();
    const pos = state.mode === "song"
      ? (notes[Math.min(index, notes.length - 1)] || { x: 0 }).x
      : notes.length;
    scrollTo(pos, false);
  }

  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(relayout, 120);
  });
  window.addEventListener("orientationchange", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(relayout, 260);
  });

  document.addEventListener("contextmenu", (e) => e.preventDefault());
  // ダブルタップでの拡大を防ぐ(iOS は user-scalable だけでは効かないことがある)
  document.addEventListener("dblclick", (e) => e.preventDefault());
  document.addEventListener("gesturestart", (e) => e.preventDefault());

  // ---- ホーム画面への追加の案内 -----------------------------------------
  function isStandalone() {
    return ["standalone", "fullscreen", "minimal-ui"].some(
      (mode) => window.matchMedia("(display-mode: " + mode + ")").matches
    ) || window.navigator.standalone === true;
  }

  function hideInstallHint(auto) {
    installHint.hidden = true;
    if (!auto) { prefs.installDismissed = true; savePrefs(); }
  }

  if (!isStandalone() && !prefs.installDismissed) installHint.hidden = false;
  document.getElementById("installHintClose").addEventListener("click", () => hideInstallHint(false));
  keyboardEl.addEventListener("pointerdown", () => hideInstallHint(true), { once: true });

  // ---- 戻るジェスチャーの抑止 -------------------------------------------
  // インストール済み(standalone)で遊んでいるとき、画面端からのスワイプが
  // 「戻る」になってアプリから抜けてしまうのを防ぐ。端スワイプ自体は
  // OSのジェスチャーなのでJSでは止められないため、ダミーの履歴を積んでおき、
  // 戻られたら積み直すことで「戻り先がない」状態を保つ。
  //
  // ただし Chrome には「ユーザー操作なしで積んだ履歴はスキップする」介入があるので、
  // 積むのはユーザー操作の最中だけにする(このアプリは常にタップして遊ぶので足りる)。
  const GUARD_DEPTH = 3;
  let guardDepth = 0;
  let backGuardActive = false;

  function pushGuard() {
    try {
      history.pushState({ pianoGuard: true }, "");
      guardDepth++;
    } catch (e) { /* history が使えない環境では何もしない */ }
  }

  function hasUserActivation() {
    const ua = navigator.userActivation;
    // 判定できない環境 (Safari など) には上記の介入自体がないので、そのまま積む
    return ua ? ua.isActive : true;
  }

  function topUpGuard() {
    if (!backGuardActive || !hasUserActivation()) return;
    while (guardDepth < GUARD_DEPTH) {
      const before = guardDepth;
      pushGuard();
      if (guardDepth === before) return; // pushState 失敗 — 無限ループ回避
    }
  }

  function updateBackGuard() {
    backGuardActive = !!(prefs.backGuard && isStandalone());
    topUpGuard();
  }

  ["pointerdown", "touchend", "click"].forEach((type) => {
    document.addEventListener(type, topUpGuard, { capture: true, passive: true });
  });

  window.addEventListener("popstate", () => {
    if (guardDepth > 0) guardDepth--;
    if (!backGuardActive) return;
    // パネルが開いていれば、戻る操作は「パネルを閉じる」に割り当てる
    if (!songPanel.hidden) songPanel.hidden = true;
    else if (!settingsPanel.hidden) settingsPanel.hidden = true;
    topUpGuard();
  });

  ["standalone", "fullscreen", "minimal-ui"].forEach((mode) => {
    const mq = window.matchMedia("(display-mode: " + mode + ")");
    const onChange = () => updateBackGuard();
    if (mq.addEventListener) mq.addEventListener("change", onChange);
    else if (mq.addListener) mq.addListener(onChange);
  });

  updateBackGuard();

  // ---- 保護者用設定(長押しでのみ開く) ----------------------------------
  let pressTimer = null;
  function startPress() {
    clearTimeout(pressTimer);
    pressTimer = setTimeout(() => {
      songPanel.hidden = true;
      settingsPanel.hidden = false;
    }, 1200);
  }
  function cancelPress() { clearTimeout(pressTimer); }

  parentCorner.addEventListener("pointerdown", startPress);
  ["pointerup", "pointerleave", "pointercancel"].forEach((type) => {
    parentCorner.addEventListener(type, cancelPress);
  });
  parentCorner.addEventListener("click", (e) => e.preventDefault());

  document.getElementById("settingsClose").addEventListener("click", () => {
    settingsPanel.hidden = true;
  });

  noteNameToggle.addEventListener("change", () => {
    prefs.noteNames = noteNameToggle.checked;
    savePrefs();
    relayout();
    // トグル操作もユーザー操作なので、ここでロックを解いておく
    unlockAudio();
  });

  guideToggle.addEventListener("change", () => {
    prefs.guide = guideToggle.checked;
    savePrefs();
    if (prefs.guide) scheduleHint(4000); else clearHintTimer();
  });

  backGuardToggle.addEventListener("change", () => {
    prefs.backGuard = backGuardToggle.checked;
    savePrefs();
    updateBackGuard();
  });

  // ---- service worker / 更新のフィードバック ----------------------------
  // Service Worker が cache-first なので、デプロイしても端末に新しい版が
  // 届いたのかが分からない。いま動いているバージョンと更新状態を
  // 保護者用設定に表示し、新しい版を見つけたらバナーで知らせる。
  //
  // ※ リリース時は service-worker.js の APP_VERSION も同じ値へ上げること。
  //    (バージョン文字列がキャッシュ名に入っているので、上げないと
  //     インストール済み端末に新しいファイルが届かない)
  const APP_VERSION = "1.2.0";

  const versionLabel = document.getElementById("versionLabel");
  const updateStatus = document.getElementById("updateStatus");
  const updateCheck = document.getElementById("updateCheck");
  const updateApply = document.getElementById("updateApply");
  const updateBanner = document.getElementById("updateBanner");
  const updateBannerText = document.getElementById("updateBannerText");

  const MIN_CHECK_INTERVAL = 60 * 1000;

  let swRegistration = null;
  let waitingWorker = null;
  let lastCheckAt = 0;
  let reloading = false;
  let bannerTimer = null;

  versionLabel.textContent = "v" + APP_VERSION;

  function setStatus(text, stateName) {
    updateStatus.textContent = text;
    updateStatus.dataset.state = stateName;
  }

  function showBanner(text, autoHideMs) {
    updateBannerText.textContent = text;
    updateBanner.hidden = false;
    clearTimeout(bannerTimer);
    if (autoHideMs) bannerTimer = setTimeout(() => { updateBanner.hidden = true; }, autoHideMs);
  }

  document.getElementById("updateBannerClose").addEventListener("click", () => {
    clearTimeout(bannerTimer);
    updateBanner.hidden = true;
  });

  try {
    if (sessionStorage.getItem("play-piano-updated")) {
      sessionStorage.removeItem("play-piano-updated");
      showBanner("v" + APP_VERSION + " に更新しました", 6000);
    }
  } catch (e) { /* sessionStorage が使えない環境では黙って諦める */ }

  function reloadForUpdate() {
    if (reloading) return;
    reloading = true;
    try { sessionStorage.setItem("play-piano-updated", "1"); } catch (e) {}
    location.reload();
  }

  function markUpdateReady(worker) {
    waitingWorker = worker;
    setStatus("新しいバージョンがあります", "ready");
    updateApply.hidden = false;
    showBanner("新しいバージョンがあります（保護者用設定から更新）");
  }

  function applyUpdate() {
    if (!waitingWorker) { reloadForUpdate(); return; }
    setStatus("更新しています…", "checking");
    waitingWorker.postMessage({ type: "SKIP_WAITING" });
    // controllerchange が届かない環境向けの保険
    setTimeout(reloadForUpdate, 3000);
  }

  function checkForUpdate(manual) {
    if (!swRegistration) return;
    if (waitingWorker) return; // すでに更新待ち
    // オフラインだと update() が確認せずに解決してしまうことがあり、
    // 「最新です」と出ると誤解を招くので先に弾く
    if (navigator.onLine === false) {
      setStatus("オフラインです（確認できません）", "error");
      return;
    }
    const now = Date.now();
    if (!manual && now - lastCheckAt < MIN_CHECK_INTERVAL) return;
    lastCheckAt = now;
    setStatus("確認しています…", "checking");
    swRegistration.update()
      .then(() => {
        if (!waitingWorker) setStatus("最新です", "latest");
      })
      .catch(() => setStatus("確認できませんでした", "error"));
  }

  function trackWorker(worker) {
    if (!worker) return;
    worker.addEventListener("statechange", () => {
      if (worker.state === "installed" && navigator.serviceWorker.controller) {
        markUpdateReady(worker);
      }
    });
  }

  updateCheck.addEventListener("click", () => checkForUpdate(true));
  updateApply.addEventListener("click", applyUpdate);

  if ("serviceWorker" in navigator) {
    // 初回登録時は clients.claim() でも controllerchange が起きるため、
    // 「もともと制御されていた」ときだけ再読み込みする
    const hadController = !!navigator.serviceWorker.controller;

    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (hadController) reloadForUpdate();
    });

    window.addEventListener("load", () => {
      navigator.serviceWorker.register("service-worker.js")
        .then((reg) => {
          swRegistration = reg;
          if (reg.waiting && navigator.serviceWorker.controller) markUpdateReady(reg.waiting);
          trackWorker(reg.installing);
          reg.addEventListener("updatefound", () => trackWorker(reg.installing));
          checkForUpdate(true);
        })
        .catch(() => setStatus("確認できませんでした", "error"));
    });

    // 開きっぱなしになりやすいので、前面に戻るたびに確認する
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) checkForUpdate(false);
    });
  } else {
    setStatus("この環境では確認できません", "error");
  }

  // ---- 起動 -------------------------------------------------------------
  buildKeyboard();
  startFree();
})();
