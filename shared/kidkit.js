// Starter kit for NEW games. The five original games keep their own copies of all this, on purpose (no refactor risk).
// Load it after grownup.js, with kidkit.css in the head. One call sets up everything the CLAUDE.md conventions ask for:
//
//   const kit = KidKit.start({
//     key: 'myGame.kids.v1', defaults: { little: {...}, big: {...} },   // settings per "Who's playing?" mode
//     title: 'Grown-up settings', help: 'One paragraph for the panel.', credit: 'optional credit line',
//     controls: [ { label: 'Cards', key: 'cards', options: [[4, '4'], [8, '8']] },   // a row of choices
//                 { toggle: 'sound', text: '🔊 Sounds' }, { button: '🔀 New game', onClick() {} } ],   // toggles and buttons share a grid
//     resize(), update(dt), draw(ctx, now),        // ctx is already scaled for devicePixelRatio; kit.W / kit.H are css px
//     down(p), move(p), up(p),                     // p = { id, x, y, x0, y0, t0, moved, cancelled }; every finger counts
//     onSetting(key), onWho(who), onDone(),        // after a panel change, a mode switch, or "Let's play!"
//     fonts(),                                     // the "Kids Rounded" font arrived: rebuild anything with cached text
//     pics: ['speaker'],                           // pictures to load up front (the hint finger and star always are)
//   });
//
// kit gives back: W, H, dpr, unit(), inset() {t,b,l,r}, settings (current mode's object), who, all, save(), panelOpen(),
// audio(), snd(), tone(), sweep(), noise(), midiFreq(), penta(), sfx.{pop, boop, sparkle, fanfare, wiggle}, canSay(), say(text),
// sticker sprites: drawSticker(ctx, name, x, y, size, rot) for an animal face (ANIMALS) or shared/art picture (ART), pic(name) preloads,
// celebration: confetti(n), burst(x, y, n, color), and helpers rnd, clamp, shuffle, pick, ROUND, EMOJI, BRIGHT, INK, DEBUG.
(() => {
  if (window.KidKit) return;
  const TAU = Math.PI * 2;
  const ROUND = '"Kids Rounded", "Arial Rounded MT Bold", "Trebuchet MS", sans-serif';
  const EMOJI = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  const BRIGHT = ['#ff3b3b', '#ff9a1f', '#f5c800', '#22b84a', '#2f7bff', '#a04dff', '#ff4fb0'];
  const INK = '#2b2d5c';
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const pick = a => a[(Math.random() * a.length) | 0];
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // Animal faces in shared/animals/ (Kenney CC0; cat, lion, sheep, bee, dinosaur Twemoji CC BY 4.0). The emoji stands in until a face loads.
  const ANIMALS = { bear: '🐻', bee: '🐝', cat: '🐱', chicken: '🐔', cow: '🐮', crocodile: '🐊', dinosaur: '🦖', dog: '🐶', duck: '🦆',
    elephant: '🐘', frog: '🐸', giraffe: '🦒', hippo: '🦛', horse: '🐴', lion: '🦁', monkey: '🐵', owl: '🦉', panda: '🐼', penguin: '🐧',
    pig: '🐷', rabbit: '🐰', sheep: '🐑', snake: '🐍', whale: '🐳', zebra: '🦓' };
  // Everything else a kid sees is Twemoji art in shared/art/ (CC BY 4.0, see CREDITS.txt), drawn by name. Never draw a system emoji
  // to a kid: it looks different on every device. The emoji here only stands in until the picture loads.
  const ART = { point: '👆', star: '⭐', 'glowing-star': '🌟', heart: '❤️', speaker: '🔊', apple: '🍎', strawberry: '🍓', balloon: '🎈',
    fish: '🐟', blossom: '🌸', cookie: '🍪', ladybug: '🐞', car: '🚗', cupcake: '🧁', banana: '🍌', cherries: '🍒', rocket: '🚀',
    sun: '☀️', moon: '🌙', rainbow: '🌈', butterfly: '🦋', mushroom: '🍄', sunflower: '🌻', tulip: '🌷', 'tropical-fish': '🐠',
    turtle: '🐢', octopus: '🐙', crab: '🦀', 'ice-cream': '🍦', donut: '🍩', watermelon: '🍉', snowman: '⛄', gift: '🎁' };

  function start(o) {
    const DEBUG = /[?&]debug/.test(location.search);
    const kit = { TAU, ROUND, EMOJI, BRIGHT, INK, DEBUG, ANIMALS, ART, rnd, clamp, pick, shuffle, W: 0, H: 0, dpr: 1 };

    // ---------- Settings (only settings are saved), one set per "Who's playing?" mode ----------
    const D = o.defaults || { little: {}, big: {} };
    const all = { little: { ...D.little }, big: { ...D.big } };
    try { const s = JSON.parse(localStorage.getItem(o.key)) || {}; Object.assign(all.little, s.little || {}); Object.assign(all.big, s.big || {}); } catch (e) {}
    kit.all = all;
    kit.save = () => { try { localStorage.setItem(o.key, JSON.stringify(all)); } catch (e) {} };
    kit.who = window.KidsGrownup && KidsGrownup.who() === 'little' ? 'little' : 'big';
    kit.settings = all[kit.who];

    // ---------- Audio: synthesized, with the shared limiter ----------
    let actx = null, master = null, noiseBuf = null, vol = 1, asleep = false;
    kit.audio = () => {
      if (!actx) {
        try {
          actx = new (window.AudioContext || window.webkitAudioContext)();
          master = actx.createGain(); master.gain.value = 0.8 * vol;
          const lim = actx.createDynamicsCompressor(); // piles of sounds squeeze down instead of distorting on tablet speakers
          lim.threshold.value = -12; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = 0.003; lim.release.value = 0.25;
          master.connect(lim); lim.connect(actx.destination);
          noiseBuf = actx.createBuffer(1, actx.sampleRate * 0.5, actx.sampleRate);
          const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        } catch (e) {}
      }
      if (actx && actx.state !== 'running' && !asleep) actx.resume().catch(() => {});
      return actx;
    };
    kit.snd = () => kit.settings.sound !== false && !!actx && actx.state === 'running' && !asleep;
    kit.now = () => (actx ? actx.currentTime : 0);
    kit.midiFreq = m => 440 * 2 ** ((m - 69) / 12);
    const PENTA = [0, 2, 4, 7, 9];
    kit.penta = i => PENTA[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5); // major pentatonic, so any run of notes sounds good
    function env(g, t, peak, attack, dur) {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    }
    kit.tone = (freq, t, dur, type = 'sine', peak = 0.18) => {
      const os = actx.createOscillator(), g = actx.createGain();
      os.type = type; os.frequency.setValueAtTime(freq, t);
      env(g, t, peak, 0.01, dur); os.connect(g).connect(master); os.start(t); os.stop(t + dur + 0.03);
    };
    kit.sweep = (type, f0, f1, fdur, t, peak, attack, dur) => {
      const os = actx.createOscillator(), g = actx.createGain();
      os.type = type; os.frequency.setValueAtTime(f0, t); os.frequency.exponentialRampToValueAtTime(f1, t + fdur);
      env(g, t, peak, attack, dur); os.connect(g).connect(master); os.start(t); os.stop(t + dur + 0.05);
    };
    kit.noise = (t, dur, peak, type, freq, freqEnd) => {
      const s = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain();
      s.buffer = noiseBuf; f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = 2;
      if (freqEnd) f.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
      env(g, t, peak, 0.005, dur);
      s.connect(f).connect(g).connect(master); s.start(t); s.stop(t + dur + 0.05);
    };
    // a few ready-made sounds; each checks snd() itself
    kit.sfx = {
      pop(step = 0) { if (!kit.snd()) return; const t = actx.currentTime; kit.tone(kit.midiFreq(67 + kit.penta(step)), t, 0.28, 'triangle', 0.2); kit.noise(t, 0.05, 0.1, 'highpass', 2500); },
      boop() { if (!kit.snd()) return; kit.sweep('sine', 300, 520, 0.08, actx.currentTime, 0.16, 0.005, 0.16); },
      wiggle() { if (!kit.snd()) return; const t = actx.currentTime; kit.tone(392, t, 0.12, 'sine', 0.1); kit.tone(349, t + 0.1, 0.16, 'sine', 0.1); },
      sparkle() { if (!kit.snd()) return; const t = actx.currentTime; [0, 4, 7, 12, 16].forEach((n, i) => kit.tone(kit.midiFreq(84 + n), t + i * 0.05, 0.25, 'sine', 0.08)); },
      fanfare() {
        if (!kit.snd()) return; const t = actx.currentTime;
        [0, 2, 4, 7, 9, 12, 14, 16].forEach((n, i) => kit.tone(kit.midiFreq(72 + n), t + i * 0.1, 0.5, 'triangle', 0.14));
        [0, 4, 7].forEach(n => kit.tone(kit.midiFreq(84 + n), t + 0.85, 0.9, 'triangle', 0.1));
      },
    };

    // short spoken words (a reward, never narration over play); the game decides when, the shared sound switch can veto
    let voice = null;
    const chooseVoice = () => {
      const vs = speechSynthesis.getVoices().filter(v => v.localService === true && /^en($|[-_])/i.test(v.lang));
      voice = vs.find(v => /samantha|karen|female|zira|aria|jenny|google us english/i.test(v.name)) || vs[0] || null;
    };
    if (window.speechSynthesis && window.SpeechSynthesisUtterance) { chooseVoice(); speechSynthesis.addEventListener('voiceschanged', chooseVoice); }
    kit.canSay = () => !!voice && vol > 0 && !asleep && (!window.KidsGrownup || KidsGrownup.sound());
    kit.say = text => {
      if (document.hidden || !kit.canSay()) return;
      speechSynthesis.cancel(); // always the newest thing, never a backlog
      const u = new SpeechSynthesisUtterance(text);
      u.voice = voice;
      u.rate = 0.9; u.pitch = 1.3; u.volume = vol;
      speechSynthesis.speak(u);
    };

    // ---------- Canvas & layout ----------
    const cv = document.createElement('canvas'); cv.className = 'kk-stage';
    document.body.prepend(cv);
    const ctx = cv.getContext('2d');
    kit.canvas = cv; kit.ctx = ctx;
    let ins = { t: 0, b: 0, l: 0, r: 0 };
    const cssInset = name => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 0;
    kit.inset = () => ins;
    kit.unit = () => Math.min(kit.W, kit.H);
    let builtW = 0, builtH = 0, builtDpr = 0;
    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2), nw = innerWidth, nh = innerHeight;
      if (nw === builtW && nh === builtH && dpr === builtDpr) return;
      redraw = true;
      builtW = kit.W = nw; builtH = kit.H = nh; builtDpr = kit.dpr = dpr;
      cv.width = Math.round(nw * dpr); cv.height = Math.round(nh * dpr);
      ins = { t: cssInset('--sat'), b: cssInset('--sab'), l: cssInset('--sal'), r: cssInset('--sar') };
      o.resize && o.resize();
    }
    addEventListener('resize', resize);

    // ---------- Sticker emoji: white outline + soft shadow, one master sprite per glyph ----------
    // The master is made at the biggest size the glyph has been asked for and only ever scaled down; a bigger request
    // replaces it. Never cache per size (per-size caches once reached 120MB, and iPad Safari kills pages over its canvas limit).
    const artImg = {}, stickers = new Map();
    const PIC = { ...ART, ...ANIMALS }, dirOf = name => (ANIMALS[name] ? 'animals' : 'art');
    kit.pic = name => { // start loading a picture (an animal face or a shared/art name); returns the key to draw (the name itself)
      if (!artImg[name] && PIC[name]) {
        const im = new Image();
        im.onload = () => { const sp = stickers.get(name); if (sp && sp.fallback) { sp.c.width = 0; stickers.delete(name); } };
        im.src = `../shared/${dirOf(name)}/${name}.png`; artImg[name] = im;
      }
      return name;
    };
    kit.animal = kit.pic;
    ['point', 'star', ...(o.pics || [])].forEach(kit.pic); // the hint finger and star, plus any the game lists, load up front
    const artReady = name => { const im = artImg[name]; return im && im.complete && im.naturalWidth > 0; };
    function sticker(glyph, size) {
      const em = Math.ceil(size * kit.dpr / 8) * 8;
      let sp = stickers.get(glyph);
      if (sp && sp.em >= em) return sp;
      if (sp) sp.c.width = 0;
      if (PIC[glyph]) kit.pic(glyph);
      const isArt = !!PIC[glyph], im = isArt && artReady(glyph) ? artImg[glyph] : null;
      const text = isArt ? (im ? null : PIC[glyph]) : glyph;
      const ol = Math.max(2, em * 0.06), pad = Math.ceil(ol + em * 0.08), side = Math.ceil(em * 1.2) + pad * 2, mid = side / 2;
      const mk = () => { const c = document.createElement('canvas'); c.width = c.height = side; return c; };
      const glyphAt = g => {
        if (im) { const k = em * 1.15 / Math.max(im.naturalWidth, im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k; g.imageSmoothingQuality = 'high'; g.drawImage(im, mid - w / 2, mid - h / 2, w, h); return; }
        g.font = `${em}px ${EMOJI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText(text, mid, mid + em * 0.04); // black first: keeps emoji fully opaque
      };
      const sil = mk(), sg = sil.getContext('2d');
      glyphAt(sg); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = '#fff'; sg.fillRect(0, 0, side, side);
      const ring = mk(), rg = ring.getContext('2d');
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; rg.drawImage(sil, Math.cos(a) * ol, Math.sin(a) * ol); }
      rg.drawImage(sil, 0, 0);
      const c = mk(), g = c.getContext('2d');
      g.shadowColor = 'rgba(43,45,92,.25)'; g.shadowOffsetY = em * 0.03; g.shadowBlur = em * 0.04;
      g.drawImage(ring, 0, 0);
      g.shadowColor = 'transparent'; g.shadowBlur = g.shadowOffsetY = 0;
      glyphAt(g);
      sil.width = ring.width = 0;
      sp = { c, em, side, fallback: isArt && !im };
      stickers.set(glyph, sp);
      return sp;
    }
    // size: the glyph's height in css px; the sprite (outline included) is drawn centered on x, y
    kit.drawSticker = (g, glyph, x, y, size, rot = 0) => {
      const sp = sticker(glyph, size), w = sp.side * size / sp.em; // the master's em maps to size css px
      if (rot) { g.save(); g.translate(x, y); g.rotate(rot); g.drawImage(sp.c, -w / 2, -w / 2, w, w); g.restore(); }
      else g.drawImage(sp.c, x - w / 2, y - w / 2, w, w);
    };
    kit.stickerBytes = () => { let n = 0; stickers.forEach(sp => { n += sp.side * sp.side * 4; }); return n; };

    // ---------- Celebration: confetti from the top, little bursts anywhere ----------
    const confetti = [], sparks = [];
    kit.confetti = (n = 90) => {
      for (let i = 0; i < n; i++) confetti.push({ x: rnd(0, kit.W), y: rnd(-kit.H * 0.5, -10), vx: rnd(-30, 30), vy: rnd(kit.H * 0.15, kit.H * 0.35), rot: rnd(0, 6), vr: rnd(-6, 6), color: BRIGHT[i % 7], t: 0 });
    };
    kit.burst = (x, y, n = 12, color) => {
      const sp = kit.unit() * 0.35;
      for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd(-0.2, 0.2); sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, r: rnd(3, 6), color: color || pick(BRIGHT) }); }
    };
    function updateFx(dt) {
      for (let i = sparks.length - 1; i >= 0; i--) { const s = sparks[i]; s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 0.92; s.vy *= 0.92; if (s.t > 0.5) sparks.splice(i, 1); }
      for (let i = confetti.length - 1; i >= 0; i--) {
        const c = confetti[i]; c.t += dt; c.x += (c.vx + Math.sin(c.t * 3 + c.rot) * 40) * dt; c.y += c.vy * dt; c.rot += c.vr * dt;
        if (c.y > kit.H + 30) confetti.splice(i, 1);
      }
    }
    function drawFx() {
      for (const s of sparks) { ctx.globalAlpha = 1 - s.t / 0.5; ctx.fillStyle = s.color; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 1;
      for (const c of confetti) { ctx.fillStyle = c.color; ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.rot); ctx.fillRect(-6, -3, 12, 6); ctx.restore(); }
    }
    kit.busyFx = () => confetti.length + sparks.length > 0;

    // ---------- Input: pointer events only, every finger tracked by pointerId ----------
    const ptrs = new Map();
    kit.pointers = ptrs;
    cv.addEventListener('pointerdown', e => {
      e.preventDefault(); kit.audio();
      try { cv.setPointerCapture(e.pointerId); } catch (err) {}
      const p = { id: e.pointerId, type: e.pointerType, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: performance.now(), moved: 0, cancelled: false };
      ptrs.set(e.pointerId, p);
      o.down && o.down(p);
    });
    addEventListener('pointermove', e => {
      const p = ptrs.get(e.pointerId);
      if (!p) { if (e.pointerType === 'mouse' && o.hover) o.hover(e.clientX, e.clientY); return; }
      p.x = e.clientX; p.y = e.clientY; p.moved = Math.max(p.moved, Math.hypot(p.x - p.x0, p.y - p.y0));
      o.move && o.move(p);
    });
    const end = cancelled => e => {
      const p = ptrs.get(e.pointerId); if (!p) return;
      ptrs.delete(e.pointerId); p.cancelled = cancelled;
      o.up && o.up(p); // a broken drag (cancelled) still arrives here, so the game can do something sensible with it
    };
    const cancel = end(true);
    addEventListener('pointerup', end(false)); addEventListener('pointercancel', cancel);
    cv.addEventListener('lostpointercapture', cancel);
    function cancelPointers() {
      for (const pointerId of ptrs.keys()) cancel({ pointerId });
    }
    addEventListener('blur', cancelPointers);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) return;
      cancelPointers();
      if (window.speechSynthesis) speechSynthesis.cancel();
    });
    addEventListener('contextmenu', e => e.preventDefault());
    document.addEventListener('gesturestart', e => e.preventDefault()); // iOS pinch zoom
    kit.isTap = p => p.moved < 12 && performance.now() - p.t0 < 600;

    // ---------- Grown-up panel (press & hold 1.5s) ----------
    const pb = document.createElement('button');
    pb.id = 'parentBtn'; pb.setAttribute('aria-label', 'Grown-up settings (press and hold)'); pb.innerHTML = '⚙️<span class="ring"></span>';
    const panel = document.createElement('div');
    panel.id = 'panel'; // grownup.js lets taps inside #panel through at goodnight
    const rows = [], grid = [];
    for (const c of o.controls || []) {
      if (c.options) {
        rows.push(`<div class="label">${esc(c.label)}</div><div class="modes${c.options.length === 2 || c.options.length === 4 ? ' two' : ''}">` +
          c.options.map(([v, t], i) => `<button type="button" data-kk-key="${esc(c.key)}" data-kk-i="${i}">${esc(t)}</button>`).join('') + '</div>');
      } else grid.push(c);
    }
    const gridHtml = grid.length ? '<div class="label">Options</div><div class="toggles">' +
      grid.map((c, i) => `<button type="button" data-kk-grid="${i}">${esc(c.text || c.button)}</button>`).join('') + '</div>' : '';
    panel.innerHTML = `<div class="card"><h2>${esc(o.title || 'Grown-up settings')}</h2><p>${esc(o.help || '')} Press and hold the ⚙️ to get back here.</p>
      <p class="kk-who"></p>${rows.join('')}${gridHtml}<div data-kg-panel></div>
      ${o.credit ? `<p class="credit">${esc(o.credit)}</p>` : ''}
      <a class="home" href="../">🏠 All games</a><button type="button" class="done">Let's play!</button></div>`;
    document.body.append(pb, panel);
    if (window.KidsGrownup) KidsGrownup.mountPanel(panel.querySelector('[data-kg-panel]'));
    const optsFor = key => (o.controls || []).find(c => c.key === key).options;
    function syncPanel() {
      panel.querySelector('.kk-who').textContent = kit.who === 'little' ? 'These settings are for 🧸 Little.' : 'These settings are for 🚀 Big kid.';
      panel.querySelectorAll('[data-kk-key]').forEach(b => b.classList.toggle('on', optsFor(b.dataset.kkKey)[+b.dataset.kkI][0] === kit.settings[b.dataset.kkKey]));
      panel.querySelectorAll('[data-kk-grid]').forEach(b => { const c = grid[+b.dataset.kkGrid]; if (c.toggle) b.classList.toggle('off', !kit.settings[c.toggle]); });
    }
    kit.syncPanel = syncPanel;
    panel.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.kkKey) {
        const k = b.dataset.kkKey; kit.settings[k] = optsFor(k)[+b.dataset.kkI][0];
        kit.save(); syncPanel(); o.onSetting && o.onSetting(k);
      } else if (b.dataset.kkGrid) {
        const c = grid[+b.dataset.kkGrid];
        if (c.toggle) { kit.settings[c.toggle] = !kit.settings[c.toggle]; kit.save(); syncPanel(); o.onSetting && o.onSetting(c.toggle); }
        else if (c.onClick) { if (c.close !== false) close(); c.onClick(); }
      } else if (b.classList.contains('done')) { close(); o.onDone && o.onDone(); }
    });
    if (window.KidsGrownup && KidsGrownup.holdGear) KidsGrownup.holdGear(pb, openPanel);
    function openPanel() { ptrs.clear(); syncPanel(); panel.classList.add('open'); }
    function close() { panel.classList.remove('open'); kit.audio(); }
    kit.panelOpen = () => panel.classList.contains('open');
    kit.openPanel = openPanel;

    // ---------- Who's playing? ----------
    addEventListener('kidswho', e => {
      const w = e.detail === 'little' ? 'little' : 'big';
      if (w === kit.who) return;
      kit.who = w; kit.settings = all[w];
      o.onWho && o.onWho(w);
      if (kit.panelOpen()) syncPanel();
    });

    // The shared grown-up timer eases the sound down at bedtime and freezes the game at goodnight
    if (window.KidsGrownup) KidsGrownup.register({
      setVolume(v) { vol = v; asleep = false; if (master) master.gain.setTargetAtTime(0.8 * v, actx.currentTime, 0.3); },
      pause() { asleep = true; ptrs.clear(); try { speechSynthesis.cancel(); } catch (e) {} if (actx) actx.suspend(); },
    });
    kit.asleep = () => asleep;

    // ---------- Loop ----------
    let last = performance.now(), redraw = true;
    function loop(t) {
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      const playing = !asleep && !kit.panelOpen();
      if (playing) { o.update && o.update(dt); updateFx(dt); }
      if (playing || redraw) {
        ctx.setTransform(kit.dpr, 0, 0, kit.dpr, 0, 0);
        o.draw && o.draw(ctx, t);
        drawFx(); redraw = false;
      }
      requestAnimationFrame(loop);
    }

    // start after the caller has its kit, so its resize() can use it
    kit.run = () => {
      resize();
      requestAnimationFrame(loop);
      if (document.fonts) document.fonts.load(`900 64px ${ROUND}`).then(() => o.fonts && o.fonts()).catch(() => {});
      // Offline support (only works over HTTPS or localhost)
      if ('serviceWorker' in navigator && window.isSecureContext) {
        navigator.serviceWorker.register('sw.js').catch(err => console.warn('Service worker registration failed', err));
      }
      return kit;
    };
    return kit;
  }

  window.KidKit = { start };
})();
