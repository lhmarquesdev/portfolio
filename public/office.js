// Sala 3D da abertura, vista por câmeras de dentro: a ilha de seis mesas, a mesa do líder, a equipe
// trabalhando sozinha, a janela para o Guaíba com barcos, e a hora e o clima de Porto Alegre agora.
// Clicar em alguém leva a câmera para trás da pessoa. Sem WebGL a abertura fica só com o texto.
{
const host = document.getElementById('office');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const T = window.THREE, SYS = window.SYSTEMS;
let renderer;
try { renderer = host && T && new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch { renderer = null; }
if (renderer) {
  document.documentElement.classList.add('has-office');
  const el = renderer.domElement; host.prepend(el);
  const small = innerWidth < 820;
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
  renderer.shadowMap.enabled = !small; renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(60, 1, .08, 220), room = new T.Group(); scene.add(room); scene.background = new T.Color(0x06131a);
  const std = (color, extra) => new T.MeshStandardMaterial({ color, roughness: .82, metalness: .04, ...extra });
  const box = (w, h, d, m, x, y, z, p = room) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const cyl = (r, h, m, x, y, z, p = room, n = 18) => { const o = new T.Mesh(new T.CylinderGeometry(r, r, h, n), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const ball = (r, m, x, y, z, p, n = 14) => { const o = new T.Mesh(new T.SphereGeometry(r, n, Math.max(8, n - 4)), m); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
  const clamp = x => Math.max(0, Math.min(1, x)), mix = (a, b, k) => a + (b - a) * k, rnd = (a, b) => a + Math.random() * (b - a);
  const lim = (x, m) => Math.max(-m, Math.min(m, x)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const seeded = s => () => (s = s * 16807 % 2147483647) / 2147483647;
  const tex = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return { c, g: c.getContext('2d'), t, w, h }; };
  const pane = (w, h, map, x, y, z, ry, p = room) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map, fog: false })); m.position.set(x, y, z); m.rotation.y = ry; p.add(m); return m; };
  const HEAD = '"Barlow Condensed", "Arial Narrow", sans-serif', SANS = 'Barlow, Arial, sans-serif', MONO = '"JetBrains Mono", ui-monospace, Menlo, Consolas, monospace';
  const pics = new Map(), pic = (name, done) => { let i = pics.get(name); if (!i) { i = new Image(); i.onload = () => { i.ok = true; done?.(); }; i.src = `img/${name}.webp`; pics.set(name, i); } return i.ok ? i : null; };
  const hhmm = () => new Date().toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' });

  // luz: o sol segue a posição real em Porto Alegre e só entra pela janela; as telas iluminam a mesa
  const hemi = new T.HemisphereLight(0xffffff, 0x0a2a30, 1); scene.add(hemi);
  const sun = new T.DirectionalLight(0xffffff, 2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006;
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 9, bottom: -8, near: .5, far: 50 }); sun.target.position.set(0, .8, 1.5); scene.add(sun, sun.target);
  const glow = new T.PointLight(0x9be9f5, 1.3, 3.4, 2); glow.position.set(1.55, 1.42, .05); scene.add(glow);

  // sala fechada: quatro paredes, teto com luminárias e a parede da janela
  const X0 = -3.9, X1 = 3.9, ZB = -3.0, ZF = 6.5, HH = 3.1, XM = (X0 + X1) / 2, ZM = (ZB + ZF) / 2, WL = ZF - ZB - .75, WZ = ZM + .08;
  const wall = std(0x2a6a76), wall2 = std(0x1c4f59), dark = std(0x0b1a1e, { roughness: .5 }), metal = std(0x8fa9ae, { roughness: .4, metalness: .5 });
  box(X1 - X0 + .4, .3, ZF - ZB + .4, std(0x174954, { roughness: .96 }), XM, -.15, ZM);
  box(X1 - X0 + .4, HH, .2, wall, XM, HH / 2, ZB - .1); box(X1 - X0, .1, .04, wall2, XM, .05, ZB + .02);
  box(X1 - X0 + .4, HH, .2, wall, XM, HH / 2, ZF + .1); box(X1 - X0, .1, .04, wall2, XM, .05, ZF - .02);
  box(.2, HH, ZF - ZB, wall, X0 - .1, HH / 2, ZM); box(.04, .1, ZF - ZB, wall2, X0 + .02, .05, ZM);
  box(.95, 2.1, .05, wall2, -2.6, 1.05, ZF - .02); box(.04, .12, .03, metal, -2.25, 1.05, ZF - .06);   // porta
  const roof = new T.Mesh(new T.PlaneGeometry(X1 - X0 + .4, ZF - ZB + .4), std(0x4f8f99)); roof.rotation.x = Math.PI / 2; roof.position.set(XM, HH, ZM); roof.castShadow = true; room.add(roof);
  const lampM = new T.MeshBasicMaterial({ color: 0xe6f4f5 });
  for (const x of [-1.9, 1.3]) for (const z of [-1.4, 1.4, 4.2]) { const l = new T.Mesh(new T.PlaneGeometry(1.5, .28), lampM); l.rotation.x = Math.PI / 2; l.position.set(x, HH - .01, z); room.add(l); }
  box(.2, .75, ZF - ZB, wall, X1 + .1, .375, ZM); box(.2, HH - 2.75, ZF - ZB, wall, X1 + .1, (HH + 2.75) / 2, ZM);
  box(.2, 2, .45, wall, X1 + .1, 1.75, ZB + .225); box(.2, 2, .3, wall, X1 + .1, 1.75, ZF - .15);
  box(.34, .05, WL, wall2, X1 - .02, .77, WZ);
  for (let k = 1; k < 6; k++) box(.1, 2, .07, dark, X1 + .08, 1.75, ZB + .45 + WL * k / 6);
  const glass = new T.Mesh(new T.PlaneGeometry(WL, 2), new T.MeshBasicMaterial({ color: 0xbfe9ff, transparent: true, opacity: .07, depthWrite: false }));
  glass.rotation.y = -Math.PI / 2; glass.position.set(X1 + .02, 1.75, WZ); room.add(glass);
  const leaf = std(0x2f9a78);
  for (const pz of [ZB + .45, ZF - .5]) { cyl(.2, .34, std(0xe8f6f7), X1 - .45, .17, pz); for (let i = 0; i < 6; i++) { const c = new T.Mesh(new T.ConeGeometry(.09, .8, 6), leaf); c.position.set(X1 - .45 + Math.cos(i * 1.05) * .14, .72, pz + Math.sin(i * 1.05) * .14); c.rotation.set(Math.sin(i * 1.05) * .45, 0, -Math.cos(i * 1.05) * .45); c.castShadow = true; room.add(c); } }

  // lá fora: os telhados do centro embaixo da janela, o fundo largo de céu e água, e a pintura do Guaíba
  { const r = seeded(5), ms = [0x2b3a44, 0x394a52, 0x4a4038, 0x33414d].map(c => std(c)); for (let i = 0; i < 24; i++) { const top = -1.35 + r() * .9; box(1 + r() * 1.4, 3, 1 + r() * 1.6, ms[i % 4], 4.9 + r() * 3.3, top - 1.5, -10 + i * .85 + r() * .3); } }
  const far = tex(8, 1680); pane(170, 28, far.t, 9.75, 2, 0, -Math.PI / 2);
  const sky = tex(2048, 840), HZ = 504;   // horizonte em 60% da altura; 60 px por unidade
  const matte = pane(34, 14, sky.t, 9.6, 2, -2, -Math.PI / 2); matte.material.transparent = true;
  const rip = tex(256, 64); { const g = rip.g, r = seeded(7); g.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { g.globalAlpha = .12 + r() * .25; g.fillRect(r() * 256, r() * 64, 6 + r() * 20, 1.6); } }
  rip.t.wrapS = rip.t.wrapT = T.RepeatWrapping; rip.t.repeat.set(9, 1);
  const ripple = new T.Mesh(new T.PlaneGeometry(26, .86), new T.MeshBasicMaterial({ map: rip.t, transparent: true, depthWrite: false, fog: false }));
  ripple.rotation.y = -Math.PI / 2; ripple.position.set(9.55, .16, -2); room.add(ripple);
  // chuva: duas cortinas de riscos do lado de fora do vidro
  const rainT = tex(128, 256); { const g = rainT.g, r = seeded(3); g.strokeStyle = '#dff3ff'; g.lineWidth = 1.2; for (let i = 0; i < 60; i++) { const x = r() * 128, y = r() * 256, l = 10 + r() * 18; g.globalAlpha = .25 + r() * .5; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 2, y + l); g.stroke(); } }
  rainT.t.wrapS = rainT.t.wrapT = T.RepeatWrapping;
  const rains = [4.5, 6.2].map((x, k) => { const t = rainT.t.clone(); t.needsUpdate = true; t.repeat.set(k ? 12 : 9, k ? 3 : 2); const m = new T.Mesh(new T.PlaneGeometry(k ? 20 : 12, 4.4), new T.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false, fog: false })); m.rotation.y = -Math.PI / 2; m.position.set(x, 1.3, ZM - k); m.visible = false; room.add(m); return m; });
  // chama do polo industrial, do outro lado, atrás dos morros
  const UF = .64, flameT = tex(64, 128); { const g = flameT.g, gr = g.createRadialGradient(32, 84, 2, 32, 70, 58); gr.addColorStop(0, '#fff0b0'); gr.addColorStop(.22, '#ffa52e'); gr.addColorStop(.55, 'rgba(255,84,16,.8)'); gr.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(32, 70, 22, 56, 0, 0, 7); g.fill(); }
  const flame = new T.Sprite(new T.SpriteMaterial({ map: flameT.t, transparent: true, depthWrite: false, opacity: 0 })); flame.center.set(.5, .12); flame.position.set(9.5, 9 - (HZ - 40) / 60, -19 + UF * 34 + 4 / 60); room.add(flame);
  let flareT = rnd(5, 10), flareOn = false, flareK = 0;

  // ---- hora e clima de Porto Alegre ----
  const solar = ms => {   // posição do sol para -30.03, -51.23
    const rad = Math.PI / 180, lat = -30.03 * rad, d = ms / 864e5 - 10957.5;
    const g = (357.529 + .98560028 * d) * rad, L = (280.459 + .98564736 * d + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * rad, e = (23.439 - .00000036 * d) * rad;
    const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), dec = Math.asin(Math.sin(e) * Math.sin(L)), ha = ((18.697374558 + 24.06570982441908 * d) % 24 * 15 - 51.23) * rad - ra;
    return { el: Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(ha)) / rad, az: (Math.atan2(-Math.sin(ha), Math.tan(dec) * Math.cos(lat) - Math.sin(lat) * Math.cos(ha)) / rad + 360) % 360 };
  };
  const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const blend = (a, b, k) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(mix(v, y[i], clamp(k))).toString(16).padStart(2, '0')).join(''); };
  // paletas por altura do sol: noite, crepúsculo, pôr do sol, dia baixo, dia alto
  const KEY = [
    { e: -8, top: '#020813', mid: '#081a30', low: '#14304a', w0: '#0e2a44', w1: '#03101a', land: '#04090f', near: '#060d12', light: '#7f9fe0', li: .45, sk: '#cfe3ea', gr: '#16363e', hi: 1.5, lamp: 2.2 },
    { e: -2, top: '#131d48', mid: '#5b3a5e', low: '#e0825a', w0: '#8a5a52', w1: '#0e2030', land: '#121a2c', near: '#0b141b', light: '#ff8f5a', li: 1.1, sk: '#e6c9c0', gr: '#1a3a44', hi: 1.5, lamp: 1.9 },
    { e: 3, top: '#22407c', mid: '#b55a4c', low: '#ffb65c', w0: '#c2743f', w1: '#102c38', land: '#1b2236', near: '#141c22', light: '#ff9d5c', li: 2.7, sk: '#ffd9bd', gr: '#1c4650', hi: 1.75, lamp: 1.3 },
    { e: 12, top: '#3b8fd0', mid: '#8cc6e6', low: '#e9efe2', w0: '#7ab4c4', w1: '#1b5672', land: '#3a6b5c', near: '#2c3d40', light: '#fff1dc', li: 2.6, sk: '#ffffff', gr: '#4a7a84', hi: 1.85, lamp: .7 },
    { e: 30, top: '#2f86cf', mid: '#7fc2e8', low: '#d5eef8', w0: '#5fb0cc', w1: '#1b5672', land: '#356b5c', near: '#2c3d40', light: '#ffffff', li: 2.6, sk: '#ffffff', gr: '#4a7a84', hi: 1.9, lamp: .6 },
  ];
  const palette = e => { let i = 0; while (i < KEY.length - 2 && e > KEY[i + 1].e) i++; const a = KEY[i], b = KEY[i + 1], k = clamp((e - a.e) / (b.e - a.e)), o = {}; for (const n in a) o[n] = typeof a[n] === 'number' ? mix(a[n], b[n], k) : blend(a[n], b[n], k); return o; };
  const WMO = c => c == null ? '' : c === 0 ? 'céu limpo' : c === 1 ? 'poucas nuvens' : c === 2 ? 'parcialmente nublado' : c === 3 ? 'nublado' : c < 50 ? 'neblina' : c < 60 ? 'garoa' : c < 70 ? 'chuva' : c < 80 ? 'neve' : c < 90 ? 'pancadas de chuva' : 'trovoada';
  const env = { el: 20, az: 0, cloud: .15, rain: 0, fog: 0, code: null, temp: null, storm: false, at: null };
  const AZ0 = 275;   // direção para onde a janela olha (oeste, um pouco ao norte)
  const UU = .41, UP = .5, UB = .585;   // posição da usina, do pórtico do cais e da ponte na pintura
  const paintSky = () => {
    const P = palette(env.el), { g, w, h } = sky, c = env.cloud, grey = env.el > 0 ? '#8d979d' : '#1b2228', night = env.el < -4, r = seeded(11);
    const sk = x => blend(x, grey, c * .72), haze = env.fog || env.rain ? `rgba(${night ? '20,28,34' : '150,160,166'},${Math.min(.6, env.fog * .5 + env.rain * .32)})` : null;
    const wt = blend(P.w0, grey, c * .55), wb = blend(P.w1, grey, c * .3), shore = blend(P.near, P.w1, .2), ground = blend(P.near, '#000000', .2);
    // fundo largo: só céu, água e chão, para o que passa das bordas da pintura
    { const f = far.g; let gr = f.createLinearGradient(0, 420, 0, 420 + HZ); gr.addColorStop(0, sk(P.top)); gr.addColorStop(.62, sk(P.mid)); gr.addColorStop(1, sk(P.low)); f.fillStyle = sk(P.top); f.fillRect(0, 0, 8, 420); f.fillStyle = gr; f.fillRect(0, 420, 8, HZ);
      gr = f.createLinearGradient(0, 420 + HZ, 0, 420 + HZ + 160); gr.addColorStop(0, wt); gr.addColorStop(1, wb); f.fillStyle = gr; f.fillRect(0, 420 + HZ, 8, 72); f.fillStyle = ground; f.fillRect(0, 420 + HZ + 72, 8, 1680); if (haze) { f.fillStyle = haze; f.fillRect(0, 0, 8, 1680); } far.t.needsUpdate = true; }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, w, h);
    let gr = g.createLinearGradient(0, 0, 0, HZ); gr.addColorStop(0, sk(P.top)); gr.addColorStop(.62, sk(P.mid)); gr.addColorStop(1, sk(P.low)); g.fillStyle = gr; g.fillRect(0, 0, w, HZ);
    if (night) { g.fillStyle = '#fff'; for (let i = 0; i < 160; i++) { g.globalAlpha = (.25 + r() * .6) * (1 - c); g.fillRect(r() * w, r() * HZ * .9, 2.4, 2.4); } g.globalAlpha = 1; }
    // sol (ou lua): só aparece quando está na direção da janela
    const da = wrap((env.az - AZ0) * Math.PI / 180) * 180 / Math.PI, sx = w * (.5 + da / 100 * .22), sy = HZ - env.el * 7, sunUp = env.el > -1.5 && Math.abs(da) < 62 && env.el < 42;
    const disc = sunUp ? (env.el < 10 ? '#ffe9b0' : '#fffbe8') : null, halo = env.el < 10 ? 'rgba(255,190,110,' : 'rgba(255,250,220,';
    if (disc) { const rr = 26; gr = g.createRadialGradient(sx, sy, 3, sx, sy, rr * 6); gr.addColorStop(0, halo + (.75 * (1 - c * .7)) + ')'); gr.addColorStop(1, halo + '0)'); g.fillStyle = gr; g.fillRect(sx - rr * 6, sy - rr * 6, rr * 12, rr * 12); g.globalAlpha = 1 - c * .75; g.fillStyle = disc; g.beginPath(); g.arc(sx, sy, rr, 0, 7); g.fill(); g.globalAlpha = 1; }
    else if (night && c < .8) { g.fillStyle = '#eef3ff'; g.globalAlpha = 1 - c; g.beginPath(); g.arc(w * .54, 330, 17, 0, 7); g.fill(); g.globalAlpha = 1; }
    // nuvens
    const n = Math.round(c * 30), tone = night ? '30,38,46' : env.el < 8 ? '255,196,170' : '255,255,255';
    for (let i = 0; i < n; i++) { const x = w * (.2 + r() * .6), y = 250 + r() * 215, ww = 70 + r() * 150; for (let k = 0; k < 5; k++) { g.fillStyle = `rgba(${tone},${.16 + r() * .18})`; g.beginPath(); g.ellipse(x + (r() - .5) * ww, y + (r() - .5) * 22, ww * (.3 + r() * .3), 12 + r() * 14, 0, 0, 7); g.fill(); } }
    // água
    gr = g.createLinearGradient(0, HZ, 0, HZ + 160); gr.addColorStop(0, wt); gr.addColorStop(1, wb); g.fillStyle = gr; g.fillRect(0, HZ, w, h - HZ);
    if (disc) for (let y = HZ + 4; y < HZ + 60; y += 5) { const k = (y - HZ) / 60, ww = 20 + k * 150 * (.5 + r() * .5); g.globalAlpha = .6 * (1 - k * .7) * (1 - c * .8); g.fillStyle = disc; g.fillRect(sx - ww / 2 + (r() - .5) * 18, y, ww, 2.6); }
    g.globalAlpha = 1;
    // polo industrial ao longe, atrás dos morros: torres, tanques e a tocha
    const fx = w * UF, ind = blend(P.land, sk(P.low), .62); g.fillStyle = ind;
    for (const [dx, hh, ww] of [[-46, 30, 3], [-34, 36, 3], [-22, 27, 5], [-8, 33, 3], [4, 40, 3], [16, 29, 6], [30, 34, 3], [42, 26, 4]]) g.fillRect(fx + dx, HZ - hh, ww, hh);
    for (const dx of [-58, 54, 66]) { g.beginPath(); g.arc(fx + dx, HZ - 21, 6, 0, 7); g.fill(); } g.fillRect(fx - 64, HZ - 22, 140, 8);
    if (night) { g.fillStyle = '#ffd9a0'; for (let i = 0; i < 16; i++) g.fillRect(fx - 60 + r() * 130, HZ - 20 - r() * 16, 2, 2); }
    // outra margem: morros ao longe e as ilhas baixas
    g.fillStyle = blend(P.land, sk(P.low), .45); g.beginPath(); g.moveTo(0, HZ + 2); for (let x = 0; x <= w; x += 16) g.lineTo(x, HZ - 12 - 14 * Math.abs(Math.sin(x * .004 + 1) + .4 * Math.sin(x * .013))); g.lineTo(w, HZ + 2); g.fill();
    g.fillStyle = P.land; g.beginPath(); g.moveTo(0, HZ + 4); for (let x = 0; x <= w; x += 10) g.lineTo(x, HZ - 5 - 5 * Math.abs(Math.sin(x * .017) + .5 * Math.sin(x * .051 + 1))); g.lineTo(w, HZ + 4); g.fill();
    // ponte do Guaíba ao longe, com o vão móvel entre as torres
    const bx = w * UB; g.fillStyle = blend(P.land, '#9aa7ad', .35); g.fillRect(bx - 110, HZ - 12, 250, 3); for (let x = bx - 104; x < bx + 140; x += 22) g.fillRect(x, HZ - 11, 2.5, 11);
    for (const x of [bx - 8, bx + 2, bx + 38, bx + 48]) g.fillRect(x, HZ - 44, 4, 40); g.fillRect(bx - 8, HZ - 46, 60, 3); g.fillRect(bx - 3, HZ - 26, 50, 4);
    if (night) { g.fillStyle = '#ff5a48'; for (const x of [bx - 7, bx + 49]) g.fillRect(x, HZ - 50, 3, 3); }
    // margem de cá: a ponta com a usina e a chaminé
    const ux = w * UU; g.fillStyle = shore; g.beginPath(); g.moveTo(0, HZ + 30); g.lineTo(ux + 130, HZ + 30); g.lineTo(ux + 165, HZ + 44); g.lineTo(0, HZ + 50); g.fill();
    const brick = blend('#b9886a', P.near, night ? .78 : env.el < 8 ? .45 : .2); g.fillStyle = brick; g.fillRect(ux, HZ + 2, 104, 30); g.fillRect(ux + 12, HZ - 7, 80, 10); g.fillRect(ux + 84, HZ - 100, 8, 132);
    g.fillStyle = night ? '#ffd27a' : blend(brick, '#000000', .35); for (let x = ux + 7; x < ux + 98; x += 12) g.fillRect(x, HZ + 11, 5, 14);
    if (night) { g.fillStyle = '#ff5a48'; g.fillRect(ux + 86, HZ - 104, 4, 4); }
    // cais com os armazéns e o pórtico, embaixo da janela
    const cy = HZ + 56; g.fillStyle = shore; g.fillRect(0, cy + 14, w, h - cy);
    const shed = blend('#d9b25f', P.near, night ? .8 : env.el < 8 ? .5 : .25), roofC = blend('#7c4a36', P.near, night ? .7 : .35), px = w * UP;
    for (let x = 30; x < w - 60; x += 132) { if (Math.abs(x + 59 - px) < 100) continue; g.fillStyle = shed; g.fillRect(x, cy, 118, 28); g.fillStyle = roofC; g.beginPath(); g.moveTo(x - 4, cy + 1); g.lineTo(x + 59, cy - 15); g.lineTo(x + 122, cy + 1); g.fill(); g.fillStyle = night ? '#ffd27a' : blend(shed, '#000000', .4); for (let k = 0; k < 5; k++) g.fillRect(x + 9 + k * 22, cy + 9, 10, 12); }
    g.fillStyle = shed; g.fillRect(px - 40, cy - 14, 80, 42); g.fillStyle = roofC; g.fillRect(px - 46, cy - 18, 92, 6); g.fillRect(px - 7, cy - 40, 14, 24); g.fillStyle = night ? '#ffd27a' : blend(shed, '#000000', .4); for (const x of [-26, -5, 16]) g.fillRect(px + x, cy, 10, 28);
    g.fillStyle = ground; g.fillRect(0, cy + 28, w, 260);
    if (night) for (let i = 0; i < 150; i++) { const x = r() * w; g.fillStyle = i % 4 ? '#ffd27a' : '#bfe9ff'; g.globalAlpha = .9; g.fillRect(x, HZ - 5 - r() * 8, 3, 3); g.globalAlpha = .2; g.fillRect(x, HZ + 4, 3, 10 + r() * 22); }
    g.globalAlpha = 1;
    if (haze) { g.fillStyle = haze; g.fillRect(0, 0, w, h); }
    // as bordas somem sobre o fundo largo, sem recorte duro
    g.globalCompositeOperation = 'destination-in';
    gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.16, '#000'); gr.addColorStop(.9, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.22, '#000'); gr.addColorStop(.8, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'source-over'; sky.t.needsUpdate = true;
    // luz da sala
    const dim = 1 - c * .55, d = (env.az - AZ0) * Math.PI / 180, e2 = Math.max(9, env.el) * Math.PI / 180;
    sun.color.set(blend(P.light, '#c9d3d8', c * .6)); sun.intensity = P.li * dim; sun.position.set(Math.cos(d) * Math.cos(e2) * 26, Math.sin(e2) * 26, 1.5 + Math.sin(d) * Math.cos(e2) * 26);
    hemi.color.set(blend(P.sk, '#dfe6e9', c * .5)); hemi.groundColor.set(P.gr); hemi.intensity = env.hi = P.hi * (1 - c * .12); glow.intensity = P.lamp + c * .5;
    lampM.color.set(night ? '#fff3d6' : '#cfe3e6'); ripple.material.opacity = 1 - c * .5; env.night = night;
    for (const m of rains) { m.visible = env.rain > 0; m.material.opacity = env.rain * .8; }
  };
  const live = document.getElementById('live');
  const refresh = () => {
    const now = env.at ?? Date.now(); Object.assign(env, solar(now)); paintSky();
    if (live) live.textContent = ['Porto Alegre agora', hhmm(), WMO(env.code), env.temp == null ? '' : `${Math.round(env.temp)} °C`].filter(Boolean).join(' · ');
    still();
  };
  const weather = () => fetch('https://api.open-meteo.com/v1/forecast?latitude=-30.03&longitude=-51.23&current=temperature_2m,weather_code,cloud_cover,precipitation&timezone=America%2FSao_Paulo')
    .then(r => r.ok ? r.json() : Promise.reject()).then(j => {
      const c = j.current, code = c.weather_code; env.code = code; env.temp = c.temperature_2m; env.cloud = clamp((c.cloud_cover ?? 0) / 100);
      env.fog = code === 45 || code === 48 ? 1 : 0; env.rain = code >= 95 ? 1 : code >= 80 ? [.55, .8, 1][code - 80] ?? .7 : code >= 61 && code <= 67 ? (code >= 65 ? 1 : code >= 63 ? .75 : .5) : code >= 51 && code <= 57 ? .35 : 0;
      env.storm = code >= 95; if (env.rain) env.cloud = Math.max(env.cloud, .9); refresh();
    }).catch(() => {});

  // ---- móveis: a ilha de seis mesas em duas fileiras e, à frente dela, a mesa do líder ----
  const wood = std(0x7b4a2b, { roughness: .6 }), woodD = std(0x56321c, { roughness: .7 });
  const COL = [1.55, -.5, -2.55], ZA = .1, ZC = 1.02, LX = 1.3, LZ = 4.1;   // colunas (a minha é a da janela), centro das duas fileiras e mesa do líder
  const station = (x, z, ry, w = 2) => {
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; room.add(g);
    box(w, .06, .85, wood, 0, .75, 0, g); for (const sx of [-1, 1]) box(.05, .72, .78, woodD, sx * (w / 2 - .05), .36, 0, g);
    box(w - .14, .42, .03, woodD, 0, .5, .38, g); box(.44, .02, .15, dark, 0, .79, -.2, g); box(.06, .025, .1, dark, -.36, .792, -.2, g); return g;
  };
  const monitor = (p, x, ry, map, w = .86, h = .5) => {
    const g = new T.Group(); g.position.set(x, .78, .2); g.rotation.y = ry; p.add(g);
    box(.26, .02, .18, dark, 0, .01, 0, g); box(.05, .22, .04, dark, 0, .12, -.03, g); box(w + .04, h + .04, .035, dark, 0, .22 + h / 2, 0, g); pane(w, h, map, 0, .22 + h / 2, .019, 0, g);
  };
  const two = (d, left, right) => { monitor(d, .47, Math.PI + .3, left); monitor(d, -.47, Math.PI - .3, right); };   // o +x da mesa é a esquerda de quem senta
  const seatM = std(0x17262b);
  const chair = (x, z, ry) => {
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; room.add(g);
    box(.5, .08, .5, seatM, 0, .43, 0, g); box(.46, .58, .07, seatM, 0, .82, -.25, g); cyl(.03, .38, metal, 0, .22, 0, g); cyl(.27, .04, metal, 0, .04, 0, g, 5); return g;
  };
  const SW = 688, SH = 400, claude = tex(SW, SH), brave = tex(SW, SH), claude2 = tex(SW, SH), claude3 = tex(SW, SH), claude4 = tex(SW, SH), claude5 = tex(SW, SH), sEloom = tex(SW, SH), sAxis = tex(SW, SH), sQual = tex(SW, SH), sSol = tex(SW, SH), sZap = tex(SW, SH), lock = tex(344, 200);
  const desks = COL.map(x => [station(x, ZA, 0), station(x, ZC, Math.PI)]), boss = station(LX, LZ, Math.PI, 2.4);
  two(desks[0][0], claude.t, brave.t); box(.2, .44, .44, dark, .82, .22, .12, desks[0][0]);
  two(desks[1][0], sEloom.t, claude2.t); two(desks[2][0], sAxis.t, claude3.t); two(desks[0][1], sQual.t, claude4.t); two(desks[1][1], lock.t, lock.t); two(desks[2][1], lock.t, lock.t);
  monitor(boss, .74, Math.PI + .42, claude5.t, .7, .407); monitor(boss, 0, Math.PI, sSol.t, .7, .407); monitor(boss, -.74, Math.PI - .42, sZap.t, .7, .407);
  chair(COL[1] + .1, ZC + .66, Math.PI + .25); chair(COL[2] - .05, ZC + .64, Math.PI - .2);

  // três TVs atrás de mim, cada uma passando a apresentação de um sistema
  const tvs = [-.9, .9, 2.7].map(x => { const t = tex(640, 364); box(1.6, .93, .07, dark, x, 2.02, ZB + .04); pane(1.52, .86, t.t, x, 2.02, ZB + .08, 0); return t; });
  const decks = SYS.map(s => ({ s, mods: s.page.modules.filter(m => !m[4]) }));
  let slideN = 0;
  const drawTV = j => {
    const t = tvs[j], g = t.g, d = decks[(j * 2 + Math.floor(slideN / 4)) % decks.length], k = slideN % 4 % d.mods.length, m = d.mods[k], im = pic(m[2], () => { drawTV(j); still(); });
    g.fillStyle = '#06181d'; g.fillRect(0, 0, t.w, t.h); g.fillStyle = d.s.color; g.fillRect(0, 0, t.w, 56);
    g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = `700 40px ${HEAD}`; g.fillText(d.s.name, 20, 30);
    g.textAlign = 'right'; g.font = `500 24px ${SANS}`; g.fillText(m[0], t.w - 20, 30);
    if (im) g.drawImage(im, 92, 62, 456, 285); else { g.fillStyle = '#a3c5cb'; g.textAlign = 'center'; g.font = `24px ${SANS}`; g.fillText(m[0], t.w / 2, 200); }
    for (let i = 0; i < Math.min(4, d.mods.length); i++) { g.fillStyle = i === k ? '#fff' : '#ffffff55'; g.fillRect(t.w / 2 - 38 + i * 20, 353, 14, 4); }
    t.t.needsUpdate = true;
  };

  // ---- telas ----
  const bar = (t, bg) => { const g = t.g; g.fillStyle = bg; g.fillRect(0, 0, t.w, t.h); g.textBaseline = 'middle'; g.textAlign = 'left'; return g; };
  let blink = 0, tab = 0;
  const wrapT = (g, txt, w) => { const ls = ['']; for (const wd of txt.split(' ')) { const t = ls.at(-1) ? ls.at(-1) + ' ' + wd : wd; if (ls.at(-1) && g.measureText(t).width > w) ls.push(wd); else ls[ls.length - 1] = t; } return ls; };
  const ease2 = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
  const cursor = (g, x, y, hit) => {
    g.save(); g.translate(x, y); if (hit) { g.strokeStyle = '#fb542b'; g.lineWidth = 3; g.beginPath(); g.arc(2, 2, 14, 0, 7); g.stroke(); }
    g.fillStyle = '#111'; g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 24); g.lineTo(6.5, 18.5); g.lineTo(11, 28); g.lineTo(15.5, 26); g.lineTo(11, 16.5); g.lineTo(19, 16.5); g.closePath(); g.stroke(); g.fill(); g.restore();
  };
  // o cursor sai do meio da página, vai até o alvo, clica e volta para o conteúdo
  const webCur = (st, to, rest = [430, 262]) => { const a = ease2(st.t / 1.1), b = ease2((st.t - 1.6) / 1.5); return [rest[0] + (to[0] - rest[0]) * (a - b), rest[1] + (to[1] - rest[1]) * (a - b)]; };
  const hit = st => st.t > 1.1 && st.t < 1.5;

  // Claude: projetos, threads e worktrees na lateral; a conversa é digitada, enviada e respondida
  const claudeUI = (t, title, groups, hi, ask, answer) => {
    const g = bar(t, '#1f1e1c'); g.fillStyle = '#262522'; g.fillRect(0, 0, 236, 400);
    g.fillStyle = '#d97757'; g.beginPath(); g.arc(26, 28, 11, 0, 7); g.fill(); g.fillStyle = '#f3efe6'; g.font = `600 25px ${SANS}`; g.fillText('Claude', 48, 29);
    let y = 72; for (const [name, rows] of groups) {
      g.fillStyle = '#8c887e'; g.font = `600 15px ${SANS}`; g.fillText(name.toUpperCase(), 16, y);
      rows.forEach(([txt, dot], i) => { const yy = y + 27 + i * 27, on = name === 'Threads' && i === hi; if (on) { g.fillStyle = '#3a3833'; g.fillRect(8, yy - 13, 220, 26); } g.fillStyle = dot; g.beginPath(); g.arc(23, yy, 5.5, 0, 7); g.fill(); g.fillStyle = on ? '#f3efe6' : '#cfcabd'; g.font = `${on ? 600 : 400} 19px ${SANS}`; g.fillText(txt, 38, yy); });
      y += 36 + rows.length * 27;
    }
    g.fillStyle = '#f3efe6'; g.font = `600 22px ${SANS}`; g.fillText(title, 256, 30); g.fillStyle = '#35332f'; g.fillRect(236, 56, 452, 1); y = 100;
    if (ask) { g.font = `17px ${SANS}`; const ls = wrapT(g, ask, 372), w = Math.max(...ls.map(l => g.measureText(l).width)) + 28, h = 16 + ls.length * 22; g.fillStyle = '#35332f'; g.beginPath(); g.roundRect(672 - w, 70, w, h, 10); g.fill(); g.fillStyle = '#f3efe6'; ls.forEach((l, i) => g.fillText(l, 686 - w, 89 + i * 22)); y = 70 + h + 28; }
    g.font = `19px ${SANS}`; answer.forEach((l, i) => { g.fillStyle = l[0] === '✓' ? '#9fd8b8' : '#cfcabd'; g.fillText(l, 256, y + i * 29); });
    g.strokeStyle = '#4a4741'; g.lineWidth = 1.5; g.strokeRect(256, 296, 416, 88); return [g, y];
  };
  const drawChat = c => {
    const cv = c.convs[c.n], hi = c.n % c.threads.length;
    const [g, y] = claudeUI(c.t, c.threads[hi], [['Projetos', c.proj], ['Threads', c.threads.map((x, i) => [x, i === hi ? '#5fe0b0' : '#e3b341'])], ['Worktrees', c.wt]], hi, c.ph ? cv[0] : '', c.ph === 2 ? cv[1].slice(0, Math.floor(c.k)) : []);
    if (c.ph === 1) { g.fillStyle = '#d97757'; g.font = `19px ${SANS}`; g.fillText('Pensando' + '.'.repeat(1 + Math.floor(c.k * 2.5) % 3), 256, y); }
    g.font = `17px ${SANS}`;
    if (c.ph === 0) { g.fillStyle = '#f3efe6'; const ls = wrapT(g, cv[0].slice(0, Math.floor(c.k)), 388); ls.forEach((l, i) => g.fillText(l, 268, 316 + i * 23)); if (blink < .6) g.fillRect(268 + g.measureText(ls.at(-1)).width + 3, 316 + (ls.length - 1) * 23 - 10, 2, 20); }
    else { g.fillStyle = '#8c887e'; g.fillText('Responder…', 268, 316); }
    c.t.t.needsUpdate = true;
  };
  const tickChat = (c, dt) => {   // devolve true quando a resposta termina e a pessoa troca de thread
    if (c.ph === 0) { c.k += dt * 15; if (c.k > c.convs[c.n][0].length + 9) { c.ph = 1; c.k = 0; } }
    else if (c.ph === 1) { c.k += dt; if (c.k > 1.7) { c.ph = 2; c.k = 0; } }
    else { c.k += dt * 1.5; if (c.k > c.convs[c.n][1].length + 3.5) { c.n = (c.n + 1) % c.convs.length; c.ph = 0; c.k = 0; return true; } }
    return false;
  };
  const chatSig = c => `${c.n}|${c.ph}|${c.ph === 0 ? Math.floor(c.k / 2) + (blink < .6 ? 'c' : '') : Math.floor(c.k * (c.ph === 1 ? 2.5 : 1))}`;
  const mkChat = (t, proj, threads, wt, convs, k0 = 0) => ({ t, proj, threads, wt, convs, n: 0, ph: calm ? 2 : 0, k: calm ? 99 : k0, sig: '' });

  // navegador: abas, endereço e o corpo da página
  const browser = (t, tabs, on, url, brand = 'Brave') => {
    const g = bar(t, '#f4f5f7'); g.fillStyle = '#d9dde3'; g.fillRect(0, 0, SW, 42);
    tabs.forEach((name, i) => { g.fillStyle = i === on ? '#f4f5f7' : '#c6ccd4'; g.fillRect(8 + i * 136, 7, 130, 35); g.fillStyle = '#1b1f24'; g.font = `${i === on ? 600 : 400} 18px ${SANS}`; g.fillText(name, 22 + i * 136, 25); });
    g.fillStyle = '#fb542b'; g.font = `700 18px ${SANS}`; g.textAlign = 'right'; g.fillText(brand, 676, 24); g.textAlign = 'left';
    g.fillStyle = '#e6e9ee'; g.fillRect(12, 50, 664, 32); g.fillStyle = '#5b6470'; g.font = `16px ${MONO}`; g.fillText(url, 26, 67); return g;
  };
  // imagem da tela, com rolagem: sc vai de 0 (topo) a 1 (fim)
  const shot = (g, name, again, sc = 0) => { const im = pic(name, again); if (im) { const sh = im.naturalWidth * 310 / SW; g.drawImage(im, 0, (im.naturalHeight - sh) * sc, im.naturalWidth, sh, 0, 90, SW, 310); } return im; };
  const scrollK = st => st.clicked ? ease2((st.t - 2.2) / 2.8) : 0;
  const TABS = [['GitHub', null], ['Ohara', 'ohara-base'], ['LinkTri', 'linktri-geral'], ['Mapa', 'mapa-mapa'], ['Eloom', 'eloom-protocolos']];
  const drawBrave = w => {
    const st = w.st, p = st.page, to = st.clicked ? p : (p + 1) % TABS.length;
    const g = browser(brave, TABS.map(x => x[0]), p, p ? `${TABS[p][0].toLowerCase()}.exemplo.com` : 'github.com/organizacao/ohara/pulls');
    if (p) shot(g, TABS[p][1], () => { drawBrave(w); still(); }, scrollK(st));
    else {
      g.fillStyle = '#1b1f24'; g.font = `600 24px ${SANS}`; g.fillText('Pull requests', 24, 114);
      [['Ajusta o proxy da homologação', '#128 · aberto', '#1f883d'], ['Corrige o teste de saúde do deploy', '#127 · aprovado', '#8250df'], ['Atualiza as notas da release', '#126 · merge feito', '#8250df'], ['Padroniza o workflow de rollback', '#125 · merge feito', '#8250df']].forEach(([t, n, c], i) => {
        const y = 170 + i * 62; g.fillStyle = '#d0d7de'; g.fillRect(24, y - 30, 640, 1); g.fillStyle = c; g.beginPath(); g.arc(42, y, 10, 0, 7); g.fill(); g.fillStyle = '#1b1f24'; g.font = `600 21px ${SANS}`; g.fillText(t, 66, y - 9); g.fillStyle = '#656d76'; g.font = `17px ${SANS}`; g.fillText(n, 66, y + 15);
      });
    }
    const c = webCur(st, [66 + to * 136, 22]); cursor(g, c[0], c[1], hit(st)); tab = p; brave.t.needsUpdate = true;
  };
  // Eloom: a pessoa navega pelos módulos no menu da esquerda
  const EL = [['eloom-geral', 'visao-geral'], ['eloom-whatsapp', 'whatsapp'], ['eloom-protocolos', 'protocolos'], ['eloom-supervisao', 'telefonia'], ['eloom-n1', 'atendimento'], ['eloom-bpmn', 'fluxos'], ['eloom-bi', 'bi']];
  const drawEloom = w => {
    const st = w.st, p = st.page, to = st.clicked ? p : (p + 1) % EL.length, g = browser(sEloom, ['Eloom', 'GitHub'], 0, 'eloom.exemplo.com/' + EL[p][1]);
    shot(g, EL[p][0], () => { drawEloom(w); still(); }, scrollK(st) * .7);
    const c = webCur(st, [38, 150 + to * 34]); cursor(g, c[0], c[1], hit(st)); sEloom.t.needsUpdate = true;
  };
  // sistema que eu não conheço por dentro: só o nome e um esqueleto de tela, sem inventar funções
  const drawSystem = w => {
    const st = w.st, p = st.page, to = st.clicked ? p : (p + 1) % 5, load = st.clicked && st.t < 1.9, g = browser(w.t, [w.name, 'GitHub'], 0, `${w.name.toLowerCase()}.exemplo.com`);
    g.fillStyle = w.color; g.fillRect(0, 90, SW, 54); g.fillStyle = '#fff'; g.font = `700 32px ${HEAD}`; g.fillText(w.name, 22, 118);
    g.fillStyle = '#e3e7ec'; g.fillRect(0, 144, 150, 256); for (let i = 0; i < 5; i++) { if (i === p) { g.fillStyle = '#fff'; g.fillRect(0, 153 + i * 38, 150, 38); g.fillStyle = w.color; g.fillRect(0, 153 + i * 38, 5, 38); } g.fillStyle = i === p ? '#7d8794' : '#c3cad3'; g.fillRect(18, 166 + i * 38, 86 + (i % 3) * 14, 12); }
    g.fillStyle = load ? '#f7f8fa' : '#fff'; for (let i = 0; i < 3; i++) g.fillRect(170 + i * 172, 162, 156, 74); g.fillRect(170, 252, 500, 132);
    if (!load) {
      g.fillStyle = '#d5dae1'; for (let i = 0; i < 3; i++) { g.fillRect(184 + i * 172, 178, 60 + (i * 31 + p * 17) % 50, 10); g.fillRect(184 + i * 172, 202, 110, 18); } for (let i = 0; i < 4; i++) g.fillRect(184, 272 + i * 27, 250 + (i * 83 + p * 61) % 210, 10);
      g.fillStyle = w.color; for (let i = 0; i < 3; i++) g.fillRect(184 + i * 172, 202, 30 + (i * 23 + p * 29) % 60, 18);
    }
    const c = webCur(st, [70, 172 + to * 38]); cursor(g, c[0], c[1], hit(st)); w.t.t.needsUpdate = true;
  };
  const bubbles = (g, list, x0, x1, y) => { g.font = `18px ${SANS}`; for (const [txt, mine, bg, fg] of list) { const w = g.measureText(txt).width + 26; g.fillStyle = bg; g.beginPath(); g.roundRect(mine ? x1 - w : x0, y, w, 38, 10); g.fill(); g.fillStyle = fg; g.fillText(txt, (mine ? x1 - w : x0) + 13, y + 20); y += 50; } };
  // as mensagens aparecem uma a uma enquanto a pessoa acompanha a conversa
  const shownN = (st, n) => st.clicked ? Math.min(n, 1 + Math.floor((st.t - 1.2) / 1.25)) : n;
  const SOL = [[['Oi! Eu sou a Sol. Como posso ajudar?', 0], ['Quero acompanhar uma solicitação.', 1], ['Claro. Qual é o número do protocolo?', 0]], [['Bom dia! Em que posso ajudar?', 0], ['Tem uma lâmpada apagada na minha rua.', 1], ['Vou registrar. Qual é o endereço?', 0]], [['Olá! Como posso ajudar hoje?', 0], ['Quais documentos preciso levar?', 1], ['Depende do serviço. Qual você procura?', 0]]];
  const drawSol = w => {
    const st = w.st, list = SOL[st.page], g = browser(sSol, ['Sol', 'Painel'], 0, 'sol.exemplo.com'); g.fillStyle = '#12303a'; g.fillRect(0, 90, SW, 310);
    g.fillStyle = '#ffc94d'; g.beginPath(); g.arc(40, 124, 16, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `700 30px ${HEAD}`; g.fillText('Sol', 68, 125); g.fillStyle = '#a3c5cb'; g.font = `16px ${SANS}`; g.fillText('assistente por texto e por voz', 112, 127);
    bubbles(g, list.slice(0, shownN(st, list.length)).map(([t, m]) => [t, m, m ? '#ffc94d' : '#1d4753', m ? '#1b1f24' : '#e8f6f7']), 24, 664, 160);
    g.strokeStyle = '#3d6570'; g.lineWidth = 1.5; g.strokeRect(24, 340, 640, 42); g.fillStyle = '#6f96a0'; g.font = `17px ${SANS}`; g.fillText('Escreva ou fale com a Sol…', 40, 362);
    const c = webCur(st, [610, 108], [420, 300]); cursor(g, c[0], c[1], hit(st)); sSol.t.needsUpdate = true;
  };
  const ZAP = [['Equipe', [['Subiu em homologação.', 0], ['Boa! Vou validar agora.', 1], ['Passou no teste de saúde.', 0], ['Então pode ir para produção.', 1]]], ['Deploys', [['Release prévia criada.', 0], ['De qual sistema?', 1], ['Ohara, versão 1.0.3.', 0], ['Fechado, obrigado.', 1]]], ['Suporte', [['Chamado resolvido.', 0], ['O cliente confirmou?', 1], ['Confirmou agora há pouco.', 0], ['Ótimo.', 1]]], ['Reunião', [['Amanhã, às 10h?', 0], ['Pode ser.', 1], ['Mando a pauta hoje.', 0], ['Combinado.', 1]]]];
  const drawZap = w => {
    const st = w.st, p = st.page, to = st.clicked ? p : (p + 1) % ZAP.length, n = shownN(st, 4);
    const g = bar(sZap, '#efeae2'); g.fillStyle = '#075e54'; g.fillRect(0, 0, SW, 52); g.fillStyle = '#fff'; g.font = `600 24px ${SANS}`; g.fillText('WhatsApp', 20, 27);
    g.fillStyle = '#fff'; g.fillRect(0, 52, 236, 348);
    ZAP.forEach(([name, msgs], i) => { const y = 92 + i * 78; if (i === p) { g.fillStyle = '#f0f2f5'; g.fillRect(0, y - 38, 236, 76); } g.fillStyle = '#25d366'; g.beginPath(); g.arc(34, y, 20, 0, 7); g.fill(); g.fillStyle = '#111b21'; g.font = `600 19px ${SANS}`; g.fillText(name, 66, y - 11); g.fillStyle = '#667781'; g.font = `15px ${SANS}`; g.fillText(msgs[i === p ? n - 1 : 3][0].slice(0, 22), 66, y + 13); });
    g.fillStyle = '#f0f2f5'; g.fillRect(236, 52, 452, 50); g.fillStyle = '#111b21'; g.font = `600 20px ${SANS}`; g.fillText(ZAP[p][0], 256, 78);
    bubbles(g, ZAP[p][1].slice(0, n).map(([t, m]) => [t, m, m ? '#d9fdd3' : '#ffffff', '#111b21']), 256, 668, 122);
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(256, 346, 412, 40, 20); g.fill(); g.fillStyle = '#8696a0'; g.font = `17px ${SANS}`; g.fillText('Mensagem', 276, 367);
    const c = webCur(st, [120, 92 + to * 78], [450, 300]); cursor(g, c[0], c[1], hit(st)); sZap.t.needsUpdate = true;
  };
  const mkWeb = (draw, n, look, dur = 5.6, more = {}) => ({ draw, n, look, dur, st: { page: 0, t: 9, clicked: true }, sig: '', ...more });
  const drawLock = () => { const g = bar(lock, '#06181d'); g.fillStyle = '#1b4a55'; g.textAlign = 'center'; g.font = `700 60px ${HEAD}`; g.fillText(hhmm(), 172, 100); lock.t.needsUpdate = true; };

  // ---- pessoas ----
  const POSE = { type: [-.6, .24, -.86], reach: [-.78, -.42, -.42], sip: [-1.0, .5, -1.9], down: [.04, -.05, -.12], hold: [-.2, .05, -1.3], talk: [-.55, .12, -1.7], mouse: [-.62, -.08, -.84] };
  const SIT = .606, STAND = .98, SC = .9;
  const hs = std(0x15191c, { roughness: .5 }), eyeM = new T.MeshBasicMaterial({ color: 0x1a1210 }), shoe = std(0xe8f6f7);
  const person = o => {
    const root = new T.Group(); root.position.set(o.x, 0, o.z); root.rotation.y = o.a; root.scale.setScalar(SC * (o.size ?? 1)); room.add(root);
    const hip = new T.Group(); hip.position.y = SIT; root.add(hip);
    const skin = std(o.skin, { roughness: .7 }), shirt = std(o.shirt, { roughness: .9 }), shade = std(new T.Color(o.shirt).multiplyScalar(.78)), pants = std(o.pants ?? 0x22445a), hairM = std(o.hair, { roughness: .95 });
    const wide = o.wide ?? 1, torso = box(.5 * wide, .6, .28, shirt, 0, .33, .02, hip); box(.52 * wide, .1, .3, shade, 0, .06, 0, hip); cyl(.06, .1, skin, 0, .65, .04, hip);
    if (o.uniform) {   // camisa social azul-marinho com gola, botões e a marca no peito
      for (const sx of [-1, 1]) { const c = box(.13, .05, .07, shade, sx * .075, .64, .115, hip); c.rotation.z = sx * -.5; }
      box(.012, .52, .004, shade, 0, .34, .162, hip); for (let i = 0; i < 4; i++) box(.02, .02, .006, std(0xdfe6ea), 0, .52 - i * .13, .163, hip);
      box(.07, .022, .006, std(0x4aa3df), .12, .47, .162, hip); box(.03, .022, .006, std(0xff8a1e), .175, .47, .162, hip);
    }
    const head = new T.Group(); head.position.set(0, .67, .05); hip.add(head);
    const skull = ball(.17, skin, 0, .17, 0, head, 22); skull.scale.set(1, 1.08, 1);
    for (const sx of [-.062, .062]) { const e = new T.Mesh(new T.SphereGeometry(.019, 10, 8), eyeM); e.scale.set(1, 1.25, .5); e.position.set(sx, .185, .16); head.add(e); const b = new T.Mesh(new T.BoxGeometry(.06, o.brow ?? .012, .02), hairM); b.position.set(sx, .228, .157); head.add(b); }
    const cap = (m, r, len, tilt) => { const c = new T.Mesh(new T.SphereGeometry(r, 22, 16, 0, Math.PI * 2, 0, Math.PI * len), m); c.scale.set(1, 1.1, 1); c.position.y = .178; c.rotation.x = tilt; c.castShadow = true; head.add(c); return c; };
    let R = .197;
    if (o.style === 'cacheado') { R = .25; cap(hairM, .177, .47, -.5); for (let i = 0; i < 30; i++) { const y = 1 - i / 29 * .82, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.4, px = Math.cos(a) * r, pz = Math.sin(a) * r; if (pz > .6 && y < .5) continue; ball(.05 + (i % 3) * .008, hairM, px * .15, .205 + y * .165, pz * .15 - .015, head, 8); } }
    else if (o.style === 'rabo') { cap(hairM, .182, .47, -.48); ball(.05, hairM, 0, .27, -.185, head, 10); const t = new T.Mesh(new T.CylinderGeometry(.045, .018, .34, 10), hairM); t.position.set(0, .1, -.235); t.rotation.x = .22; t.castShadow = true; head.add(t); }
    else if (o.style === 'topete') {   // lados curtos e topo penteado para cima
      R = .212; cap(hairM, .178, .42, -.32); const t = ball(.1, hairM, 0, .34, .02, head, 14); t.scale.set(1.2, .5, 1.5); const f = ball(.05, hairM, 0, .355, .115, head, 10); f.scale.set(1.7, .8, 1);
    } else if (o.style === 'franja') {   // cabelo cheio, com franja na testa e mechas vermelhas
      R = .214; cap(hairM, .187, .5, -.3); const red = std(0xb5202a, { roughness: .9 });
      for (let i = 0; i < 7; i++) { const x = (i - 3) * .04; ball(i === 1 || i === 4 ? .04 : .047, i === 1 || i === 4 ? red : hairM, x, .282 - Math.abs(x) * .22, .142 - Math.abs(x) * .3, head, 8); }
      for (const [x, y, z, r, m] of [[-.08, .365, .03, .055, hairM], [.07, .37, -.02, .055, hairM], [0, .38, .05, .055, hairM], [.1, .35, .07, .05, hairM], [-.12, .34, -.04, .055, hairM], [.02, .365, -.09, .055, hairM], [-.1, .35, .09, .05, hairM]]) ball(r, m, x, y, z, head, 8);
    } else {   // curto, com o topo um pouco mais alto
      cap(hairM, .181, .43, -.38); for (const [x, z] of [[-.07, .06], [0, .09], [.07, .06], [-.04, 0], [.04, 0]]) ball(.05, hairM, x, .335, z, head, 8);
    }
    if (o.beard === 'cav') { const c = ball(.052, hairM, 0, .04, .128, head, 12); c.scale.set(1.15, .8, .7); box(.1, .015, .02, hairM, 0, .112, .166, head); for (const sx of [-1, 1]) { const b = box(.014, .055, .02, hairM, sx * .052, .086, .153, head); b.rotation.z = sx * .18; } }
    else if (o.beard === 'cheia') {
      const bm = std(o.beardC ?? o.hair, { roughness: .95 });
      const b = new T.Mesh(new T.SphereGeometry(.176, 28, 12, Math.PI / 2 - 2.0, 4.0, Math.PI * .575, Math.PI * .425), bm); b.scale.set(1, 1.15, 1.02); b.position.set(0, .17, .004); b.castShadow = true; head.add(b);
      box(.115, .022, .02, bm, 0, .121, .168, head); box(.052, .012, .012, std(0xa9635a), 0, .099, .173, head);
    }
    if (o.ear) cyl(.006, .06, metal, -.176, .1, .005, head, 6);   // brinco
    if (o.hs !== false) {   // headset sem fio
      const band = new T.Mesh(new T.TorusGeometry(R, .014, 8, 22, Math.PI), hs); band.position.set(0, .17, -.01); band.scale.x = .195 / R; head.add(band);
      for (const sx of [-.19, .19]) { const c = new T.Mesh(new T.CylinderGeometry(.052, .052, .045, 14), hs); c.rotation.z = Math.PI / 2; c.position.set(sx, .16, -.01); head.add(c); }
      const mic = new T.Mesh(new T.BoxGeometry(.012, .012, .15), hs); mic.position.set(.175, .1, .07); mic.rotation.x = .35; head.add(mic);
    }
    const arm = sx => { const sh = new T.Group(); sh.position.set(sx * wide, .54, .02); hip.add(sh); box(.12, .32, .12, shirt, 0, -.15, 0, sh); const elb = new T.Group(); elb.position.y = -.3; sh.add(elb); box(.105, .3, .105, shirt, 0, -.14, 0, elb); const hand = ball(.058, skin, 0, -.31, 0, elb, 12); return { sh, elb, hand, cur: [...POSE.type] }; };
    const leg = sx => { const up = new T.Group(); up.position.set(sx, 0, 0); hip.add(up); box(.17, .44, .17, pants, 0, -.22, 0, up); const knee = new T.Group(); knee.position.y = -.44; up.add(knee); box(.15, .5, .15, pants, 0, -.25, 0, knee); box(.16, .08, .27, o.uniform ? dark : shoe, 0, -.5, .06, knee); return { up, knee }; };
    const arms = [arm(.3), arm(-.3)];
    if (o.watch) { box(.118, .04, .118, dark, 0, -.245, 0, arms[0].elb); box(.07, .045, .02, o.watch === 1 ? metal : dark, 0, -.245, .06, arms[0].elb); }   // relógio no pulso esquerdo
    const can = new T.Group(); can.rotation.order = 'YXZ'; room.add(can);
    if (o.mate) { const c = ball(.052, std(0x5a3a1e, { roughness: .6 }), 0, -.012, 0, can, 12); c.scale.set(1, 1.15, 1); cyl(.037, .016, metal, 0, .045, 0, can); cyl(.03, .01, std(0x4c7a2e), 0, .05, 0, can); const b = cyl(.006, .14, metal, .012, .105, .012, can, 6); b.rotation.z = -.22; }   // cuia de chimarrão
    else { cyl(.034, .125, std(0x10181b, { roughness: .3, metalness: .7 }), 0, 0, 0, can); cyl(.0345, .04, std(o.can ?? 0x35c3d6, { roughness: .3, metalness: .5 }), 0, -.01, 0, can); cyl(.03, .006, metal, 0, .065, 0, can); }
    const f = o.a ? -1 : 1, home = new T.Vector3(o.x - .5 * f, .845, o.z + .5 * f), cz = o.z - .04 * f;
    return { o, f, root, hip, torso, head, skull, arms, legs: [leg(.12), leg(-.12)], can, home, chair: chair(o.x, cz, o.a), cz, seat: { x: o.x, z: o.z, a: o.a },
      a: o.a, aTo: o.a, sit: 1, sitK: 1, ph: Math.random() * 6, ph0: Math.random() * 6, moving: false, typing: true, armT: [POSE.type, POSE.type], canHold: false, canK: 0, sipK: 0, chairK: 0, chairTo: 0,
      seq: [], t: 0, idle: o.idle, first: o.first, away: false, talk: null, glance: false, watching: false };
  };
  const SA = -.68, SF = ZC + .8;   // assentos da fileira do fundo e da fileira da frente
  const NAVY = 0x27304a, SLACK = 0x1b1f27;
  const eu = person({ name: 'Luis Henrique Marques (eu)', x: COL[0], z: SA, a: 0, skin: 0xc8946f, shirt: NAVY, pants: SLACK, hair: 0x14100e, style: 'cacheado', beard: 'cav', me: true, uniform: true, watch: 1, brow: .018, wide: 1.08, idle: 1.2, first: 'sip' });
  const p2 = person({ name: 'Rafael Beus', x: COL[1], z: SA, a: 0, skin: 0xe9bfa0, shirt: NAVY, pants: SLACK, hair: 0x8a4420, style: 'curto', beard: 'cheia', uniform: true, watch: 2, brow: .016, wide: 1.05, can: 0xe3b341, idle: 4, first: 'trip' });
  const p3 = person({ name: 'Luiza Rodrigues', x: COL[2], z: SA, a: 0, skin: 0xdcae8e, shirt: 0xf2f5f5, hair: 0x1c1512, style: 'rabo', can: 0xff5a36, idle: 17, first: 'sip' });
  const p4 = person({ name: 'Luis Henrique Cardoso', x: COL[0], z: SF, a: Math.PI, skin: 0xe6bd9d, shirt: NAVY, pants: SLACK, hair: 0x14100e, style: 'franja', uniform: true, watch: 2, ear: true, brow: .016, can: 0x5fe0b0, idle: 9, first: 'chat' });
  const p5 = person({ name: 'Marcos Mota', x: LX, z: LZ + .8, a: Math.PI, skin: 0xd9a988, shirt: NAVY, pants: SLACK, hair: 0x17120f, style: 'topete', beard: 'cheia', uniform: true, brow: .016, mate: true, idle: 6, first: 'sip' });
  const DOT = '#35c3d6', OFF = '#6f6b62', WES = [['Wescctech', '#d97757']];
  eu.pc = { chatLook: 1, wi: 0, stage: 'chat', webs: [mkWeb(drawBrave, TABS.length, -1)], chat: mkChat(claude, [['Wescctech', '#d97757'], ['Portfólio', OFF]], ['Proxy da homologação', 'Pedido do cliente', 'Revisar PR do time'], [['ohara · homologacao', DOT], ['eloom · ajuste-formulario', DOT], ['linktri · ajuste-qr', OFF]], [
    ['Sobe a versão nova do Ohara para homologação e me avisa quando o teste de saúde passar.', ['Subindo o Ohara v1.0.3:', '✓ imagem criada', '✓ container trocado na homologação', '✓ teste de saúde respondeu 200']],
    ['O cliente pediu um campo novo no formulário de atendimento. Qual o melhor jeito de encaixar?', ['Dá para resolver por configuração:', '• o campo entra no modelo de formulário', '• nada muda para os outros clientes', '✓ abri o PR com o ajuste e os testes']],
    ['Revisa o PR #128 do time e me diz o que falta para eu aprovar.', ['Revisei o diff. Falta pouco:', '✓ testes passando', '✓ sem dados sensíveis no diff', '• falta a nota da release']]], 30) };
  p2.pc = { chatLook: -1, wi: 0, stage: 'web', webs: [mkWeb(drawEloom, EL.length, 1)], chat: mkChat(claude2, WES, ['Ajuste no Eloom', 'Teste do N1 para o N2', 'Consulta lenta'], [['eloom · ajuste-filtro', DOT], ['homologacao', OFF]], [
    ['Ajusta o filtro da lista de protocolos para aceitar mais de um status.', ['Ajustei o filtro:', '✓ aceita vários status', '✓ teste novo cobrindo o caso', '• PR pronto para revisão']],
    ['Escreve o teste do escalonamento do N1 para o N2.', ['Teste escrito:', '✓ o protocolo vira serviço', '✓ time e prazo corretos', '✓ passou no container local']],
    ['Por que esta consulta ficou lenta?', ['Faltava um índice:', '• a busca lia a tabela inteira', '✓ índice criado em migration aditiva']]]) };
  p3.pc = { chatLook: -1, wi: 0, stage: 'chat', webs: [mkWeb(drawSystem, 5, 1, 5.6, { t: sAxis, name: 'Axis', color: '#3949ab' })], chat: mkChat(claude3, WES, ['Tela nova', 'Revisão antes do PR', 'Teste falhando'], [['axis · tela-nova', DOT], ['homologacao', OFF]], [
    ['Monta a tela de listagem com busca e paginação.', ['Tela criada:', '✓ busca por nome', '✓ paginação', '• falta conferir no celular']],
    ['Revisa este diff antes de eu abrir o PR.', ['Revisei. Dois pontos:', '• falta uma validação', '✓ o resto está consistente']],
    ['Por que este teste falha só no container?', ['Era o fuso horário:', '• o teste dependia da data local', '✓ corrigido para usar UTC']]], 55) };
  p4.pc = { chatLook: -1, wi: 0, stage: 'chat', webs: [mkWeb(drawSystem, 5, 1, 5.6, { t: sQual, name: 'Qualita', color: '#1b8a5a' })], chat: mkChat(claude4, WES, ['Relatório novo', 'Refatoração', 'Container local'], [['qualita · relatorio', DOT], ['homologacao', OFF]], [
    ['Cria o relatório com filtro por período.', ['Relatório criado:', '✓ filtro por período', '✓ exportação', '• PR aberto para revisão']],
    ['Separa este componente em partes menores.', ['Separei em três partes:', '✓ mesma tela, código mais simples', '✓ testes passando']],
    ['Como subo isto no container local?', ['Com o Compose do projeto:', '• docker compose up -d --build', '✓ sistema no ar em localhost']]], 12) };
  p5.pc = { chatLook: 1, wi: 0, stage: 'web', webs: [mkWeb(drawSol, SOL.length, 0, 6), mkWeb(drawZap, ZAP.length, -1, 7)], chat: mkChat(claude5, WES, ['Resumo da semana', 'Pauta da reunião', 'Prioridades'], [['homologacao', DOT], ['main', OFF]], [
    ['Resume os PRs abertos da semana por sistema.', ['Resumo da semana:', '• 3 PRs em revisão', '• 2 aprovados e em homologação', '✓ nenhum parado há mais de dois dias']],
    ['Monta a pauta da reunião com o time.', ['Pauta sugerida:', '• o que subiu para a produção', '• o que está em homologação', '• próximos pedidos dos clientes']],
    ['O que priorizar nesta semana?', ['Sugestão de ordem:', '• correções que afetam cliente', '• melhorias já validadas', '• demandas novas']]]) };
  // a pessoa no computador: digita o prompt, lê a resposta, pega o mouse e troca de aba ou de página
  const tickPC = (p, dt) => {
    const pc = p.pc;
    if (p.away || p.seq.length || p.talk) {   // longe do teclado, o Claude segue respondendo; a resposta espera a pessoa voltar
      const c = pc.chat; if (pc.stage !== 'chat' || !c.ph) return;
      if (c.ph === 1) { c.k += dt; if (c.k > 1.7) { c.ph = 2; c.k = 0; } } else c.k = Math.min(c.convs[c.n][1].length + 3, c.k + dt * 1.5);
      const sig = chatSig(c); if (sig !== c.sig) { c.sig = sig; drawChat(c); } return;
    }
    if (pc.stage === 'chat') {
      const c = pc.chat, done = tickChat(c, dt); p.look = pc.chatLook; p.typing = c.ph === 0; p.armT[0] = p.armT[1] = POSE.type;
      const sig = chatSig(c); if (sig !== c.sig) { c.sig = sig; drawChat(c); }
      if (done) { pc.stage = 'web'; const w = pc.webs[pc.wi]; w.st.t = 0; w.st.clicked = false; }
    } else {
      const w = pc.webs[pc.wi], st = w.st; st.t += dt; p.look = w.look; p.typing = false; p.armT[0] = POSE.type; p.armT[1] = POSE.mouse;
      if (!st.clicked && st.t >= 1.2) { st.clicked = true; st.page = (st.page + 1) % w.n; }
      const sig = `${st.page}|${Math.floor(st.t * 9)}`; if (sig !== w.sig) { w.sig = sig; w.draw(w); }
      if (st.t > w.dur) { pc.stage = 'chat'; pc.wi = (pc.wi + 1) % pc.webs.length; p.armT[1] = POSE.type; }
    }
  };
  const people = [eu, p2, p3, p4, p5], pairs = [[eu, p2], [p2, p3], [eu, p4], [p4, p5]];
  people.forEach((p, i) => { p.root.userData.pi = i; });

  // balão de conversa
  const bub = tex(128, 80); { const g = bub.g; g.fillStyle = '#e8f6f7'; g.beginPath(); g.roundRect(4, 4, 120, 56, 18); g.fill(); g.beginPath(); g.moveTo(34, 58); g.lineTo(30, 78); g.lineTo(54, 58); g.fill(); g.fillStyle = '#05181d'; for (const x of [40, 64, 88]) { g.beginPath(); g.arc(x, 32, 7, 0, 7); g.fill(); } }
  const bubble = new T.Sprite(new T.SpriteMaterial({ map: bub.t, depthTest: false, transparent: true })); bubble.scale.set(.42, .26, 1); bubble.visible = false; bubble.renderOrder = 5; room.add(bubble);
  let chatNow = null, hold = false;

  // cada pessoa executa uma fila de passos
  const wait = (d, enter) => ({ d, enter });
  const moveTo = (x, z) => ({ d: 1, enter(p) { this.x0 = p.root.position.x; this.z0 = p.root.position.z; this.d = Math.max(.05, Math.hypot(x - this.x0, z - this.z0) / 1.05); p.aTo = Math.atan2(x - this.x0, z - this.z0); p.moving = true; }, tick(p, k) { p.root.position.x = mix(this.x0, x, k); p.root.position.z = mix(this.z0, z, k); }, exit(p) { p.moving = false; } });
  const rest = p => { p.idle = rnd(7, 14); };
  const sipSeq = () => [wait(.45, p => { p.armT[1] = POSE.reach; }), wait(.6, p => { p.canHold = true; p.armT[1] = POSE.sip; }), wait(.9), wait(.55, p => { p.armT[1] = POSE.reach; }), wait(.35, p => { p.canHold = false; p.armT[1] = POSE.type; rest(p); })];
  const SPOTS = [-1.5, -.5, .5, 1.5, 2.9, 4], taken = SPOTS.map(() => false), WX = 3.25;
  const tripSeq = (p, k) => {
    const az = p.seat.z - p.f * .95, sx = p.seat.x + .62, s = [
      wait(.45, p => { p.away = true; p.typing = false; p.armT[1] = POSE.reach; }),
      wait(.8, p => { p.canHold = true; p.sit = 0; p.chairTo = 1; p.armT = [POSE.down, POSE.hold]; }),
      moveTo(sx, p.seat.z), moveTo(sx, az), moveTo(WX, az), moveTo(WX, SPOTS[k]), wait(.5, p => { p.aTo = Math.PI / 2; p.watching = true; })];
    for (let i = 0, n = 2 + Math.floor(Math.random() * 2); i < n; i++) s.push(wait(rnd(2.5, 5)), wait(.6, p => { p.armT[1] = POSE.sip; }), wait(.9), wait(.5, p => { p.armT[1] = POSE.hold; }));
    s.push(wait(rnd(1.5, 3.5)), wait(.05, p => { p.watching = false; }), moveTo(WX, az), moveTo(sx, az), moveTo(sx, p.seat.z), moveTo(p.seat.x, p.seat.z),
      wait(.8, p => { p.aTo = p.seat.a; p.sit = 1; p.chairTo = 0; p.armT = [POSE.type, POSE.reach]; }),
      wait(.4, p => { p.canHold = false; p.armT[1] = POSE.type; p.away = false; p.typing = true; taken[k] = false; rest(p); }));
    return s;
  };
  const chat = (a, b) => {
    const d = rnd(4.5, 7.5); chatNow = { a, b, t: 0, d };
    for (const [p, q, lead] of [[a, b, 0], [b, a, 1]]) p.seq.push(wait(d, p => { p.typing = false; p.talk = q; p.armT[lead] = POSE.talk; }), wait(.3, p => { p.talk = null; p.armT = [POSE.type, POSE.type]; p.typing = true; rest(p); }));
  };
  const glanceSeq = () => [wait(rnd(3, 6), p => { p.glance = true; }), wait(.2, p => { p.glance = false; })];
  const free = p => !p.seq.length && !p.away;
  const trip = p => { const open = SPOTS.map((_, i) => i).filter(i => !taken[i] && Math.abs(SPOTS[i] - p.seat.z) < 4.2), k = open[Math.floor(Math.random() * open.length)]; if (k == null || people.filter(x => x.away).length >= 2) return false; taken[k] = true; p.seq.push(...tripSeq(p, k)); return true; };
  const choose = p => {
    const what = p.first || (Math.random() < .34 ? 'sip' : Math.random() < .4 ? 'chat' : Math.random() < .55 ? 'trip' : 'work'); p.first = null;
    if (what === 'sip') p.seq.push(...sipSeq());
    else if (what === 'chat') { const pr = pairs.filter(x => x.includes(p)).map(x => x[0] === p ? x[1] : x[0]).filter(free); if (pr.length && !chatNow) chat(p, pr[Math.floor(Math.random() * pr.length)]); else p.idle = rnd(2, 5); }
    else if (what === 'trip') { if (!trip(p)) p.idle = rnd(3, 6); }
    else p.idle = rnd(4, 9);
  };

  // ---- barcos ----
  const boats = [], hullW = std(0xf2f5f5), hullD = std(0x26323a), hullR = std(0xb4402d), LANES = [[.4, .34], [.22, .5], [.02, .72]];
  const mkBoat = kind => {
    const g = new T.Group();
    if (kind === 0) { g.userData.k = .8; box(.5, .2, 1.5, hullW, 0, .1, 0, g); const s = new T.Mesh(new T.ConeGeometry(.5, 1.5, 3), hullW); s.scale.set(.08, 1, 1); s.position.set(0, 1.05, .1); g.add(s); cyl(.02, 1.6, hullD, 0, .95, -.12, g, 6); }   // veleiro
    else if (kind === 1) { box(.7, .26, 2.6, hullW, 0, .13, 0, g); box(.6, .34, 1.7, std(0x2f6aa3), 0, .43, -.1, g); box(.62, .12, 1.5, hullD, 0, .45, -.1, g); box(.5, .08, 1.2, hullW, 0, .65, -.15, g); }   // catamarã de passageiros
    else if (kind === 2) { g.userData.k = .8; box(.9, .5, 4.4, hullD, 0, .25, 0, g); box(.92, .14, 4.42, hullR, 0, .05, 0, g); const cs = [0xff5a36, 0x35c3d6, 0xe3b341, 0x5fe0b0, 0xf2f5f5]; for (let i = 0; i < 6; i++) box(.7, .34, .5, std(cs[i % 5]), 0, .68, -1.2 + i * .56, g); box(.8, .9, .6, hullW, 0, .95, -1.85, g); }   // cargueiro
    else { box(.5, .22, 1.3, hullR, 0, .11, 0, g); box(.4, .3, .5, hullW, 0, .37, -.2, g); cyl(.015, .6, hullD, 0, .6, .3, g, 6); }   // barco de pesca
    g.traverse(o => { o.castShadow = o.receiveShadow = false; }); return g;
  };
  let boatT = 2.5;
  const spawn = kind => {
    const used = boats.map(b => b.lane), open = [0, 1, 2].filter(l => !used.includes(l)), lane = open[Math.floor(Math.random() * open.length)], dir = Math.random() < .5 ? 1 : -1; kind ??= Math.floor(Math.random() * 4);
    const g = mkBoat(kind); g.scale.setScalar(LANES[lane][1] * (g.userData.k ?? 1)); g.rotation.y = dir > 0 ? 0 : Math.PI; g.position.set(9.3 - lane * .03, LANES[lane][0] - .04, dir > 0 ? -11 : 9); room.add(g);
    const b = { g, lane, dir, v: rnd(.38, .7) * (kind === 2 ? .7 : 1), ph: Math.random() * 6 }; boats.push(b);
    for (const p of people) if (free(p) && Math.random() < .55) p.seq.push(...glanceSeq());
    return b;
  };

  // ---- câmeras: uma geral, uma atrás de cada pessoa e uma virada para o Guaíba ----
  const seatCam = (p, back = 1.45, hf = 64) => ({ who: p, pos: [p.seat.x - .5 * p.f, 2.05, p.seat.z - back * p.f], at: [p.seat.x + .08 * p.f, 1.12, p.seat.z + .95 * p.f], hf });
  const CAMS = [{ label: 'Sala', pos: [X0 + .45, 2.6, 5.1], at: [1.5, .55, .5], hf: 86 },
    { label: 'Minha mesa', short: 'Eu', ...seatCam(eu) }, { label: 'Mesa do Rafael', short: 'Rafael', ...seatCam(p2) }, { label: 'Mesa da Luiza', short: 'Luiza', ...seatCam(p3) }, { label: 'Mesa do Luis Cardoso', short: 'Luis C.', ...seatCam(p4) }, { label: 'Mesa do Marcos', short: 'Marcos', ...seatCam(p5, 1.32, 76) },
    { label: 'Guaíba', pos: [.7, 2.1, 3.3], at: [9.3, 1.0, .9], hf: 64 }];
  const chips = document.getElementById('cams'), camName = document.getElementById('camname'), V = () => new T.Vector3();
  const cp = V(), ca = V(), wp = V(), wa = V(), dir = V(), v3 = V(), UPV = new T.Vector3(0, 1, 0);
  const m1 = V(), m2 = V(), m3 = V(), m4 = V(), m5 = V(), vt = V(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), q3 = new T.Quaternion();
  const L1 = .3, L2 = .31, XA = new T.Vector3(1, 0, 0), DOWN = new T.Vector3(0, -1, 0), POLE = new T.Vector3(-.55, -1, -.2).normalize();
  const MOUTH = new T.Vector3(0, .097, .172), TIPC = new T.Vector3(0, .066, 0), TIPM = new T.Vector3(.027, .175, .012);
  let camId = 0, hfC = 90, snap = true, yaw = 0, yawC = 0, clock = 0, drag = null, touched = false, aspect = 1;
  const aim = dt => {
    const c = CAMS[camId], p = c.who; let hf = c.hf;
    if (p && p.sitK < .6) {   // de pé: a câmera segue a pessoa por trás, em terceira pessoa
      const fx = Math.sin(p.a), fz = Math.cos(p.a), x = p.root.position.x, z = p.root.position.z;
      wp.set(Math.max(X0 + .3, Math.min(X1 - .3, x - fx * 2.1 + fz * .45)), 2.15, Math.max(ZB + .3, Math.min(ZF - .3, z - fz * 2.1 - fx * .45))); wa.set(x + fx * 3, 1.25, z + fz * 3); hf = 68;
    } else { wp.fromArray(c.pos); wa.fromArray(c.at); }
    const k = snap ? 1 : Math.min(1, dt * 3); cp.lerp(wp, k); ca.lerp(wa, k); hfC += (hf - hfC) * k; snap = false;
    dir.copy(ca).sub(cp).applyAxisAngle(UPV, yawC); cam.position.copy(cp); cam.lookAt(v3.copy(cp).add(dir));
    const fov = Math.min(80, 2 * Math.atan(Math.tan(hfC * Math.PI / 360) / aspect) * 180 / Math.PI); if (Math.abs(fov - cam.fov) > .01) { cam.fov = fov; cam.updateProjectionMatrix(); }
  };
  const setCam = i => {
    if (!CAMS[i]) return; camId = i; snap = true; yaw = yawC = 0; touched = false;
    chips?.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    if (camName) camName.textContent = `CAM 0${i + 1} · ${CAMS[i].label}`;
    if (!calm) el.animate([{ opacity: .2 }, { opacity: 1 }], { duration: 260 }); still();
  };
  CAMS.forEach((c, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = c.short ?? c.label; b.setAttribute('aria-label', 'Câmera: ' + c.label); b.setAttribute('aria-pressed', !i); b.addEventListener('click', () => setCam(i)); chips?.append(b); });

  function tick(p, dt) {
    if (p.seq.length) { const s = p.seq[0]; if (!s.on) { s.on = true; p.t = 0; s.enter?.(p); } p.t += dt; s.tick?.(p, Math.min(1, p.t / s.d)); if (p.t >= s.d) { s.exit?.(p); p.seq.shift(); } }
    else if (!calm && !hold) { p.idle -= dt; if (p.idle <= 0) choose(p); }
    const q = Math.min(1, dt * 6), k = p.sitK += (p.sit - p.sitK) * Math.min(1, dt * 4.5);
    if (p.moving) p.ph += dt * 8;
    p.hip.position.y = mix(STAND, SIT, k) + (p.moving ? Math.abs(Math.sin(p.ph)) * .02 : 0);
    p.legs.forEach((l, i) => { const s = p.moving ? Math.sin(p.ph + i * Math.PI) : 0; l.up.rotation.x = mix(s * .55, -Math.PI / 2, k); l.knee.rotation.x = mix(p.moving ? Math.max(0, Math.sin(p.ph + i * Math.PI - 1.2)) * .8 : 0, Math.PI / 2, k); });
    p.arms.forEach((a, i) => {
      const t = p.armT[i], sg = i ? 1 : -1; for (let j = 0; j < 3; j++) a.cur[j] += (t[j] - a.cur[j]) * Math.min(1, dt * 9);
      const tap = p.typing && t === POSE.type ? 1 : 0, sw = p.moving && t === POSE.down ? Math.sin(p.ph + Math.PI) * .45 : 0, wave = t === POSE.talk ? Math.sin(clock * 6 + p.ph0) * .18 : 0;
      a.sh.rotation.x = a.cur[0] + sw + Math.sin(clock * 15 + i * 2 + p.ph0) * .012 * tap; a.sh.rotation.z = (a.cur[1] + (t === POSE.mouse ? Math.sin(clock * 2.6 + p.ph0) * .05 : 0)) * sg; a.elb.rotation.x = a.cur[2] + wave + Math.sin(clock * 15 + i * 2.4 + p.ph0 + 1) * .05 * tap;
    });
    p.a += wrap(p.aTo - p.a) * q; p.root.rotation.y = p.a;
    p.sipK += ((p.armT[1] === POSE.sip ? 1 : 0) - p.sipK) * Math.min(1, dt * 7);
    // para onde a pessoa olha: quem conversa com ela, o barco que passa, ou a própria tela
    let hy = 0, hp = k > .5 ? .13 : .03, tw = 0; const x = p.root.position.x, z = p.root.position.z;
    if (k > .5 && !p.away) hy = (p.look ?? 0) * .3;
    if (p.talk) { const h = wrap(Math.atan2(p.talk.root.position.x - x, p.talk.root.position.z - z) - p.a); tw = lim(h * .4, .5); hy = lim(h - tw, 1); hp = -.04 + Math.sin(clock * 5 + p.ph0) * .05; }
    else if (p.glance || p.watching) { const b = boats[0], h = wrap(Math.atan2(9.3 - x, (b ? b.g.position.z : z) - z) - p.a); tw = p.watching ? 0 : lim(h * .3, .4); hy = lim(h - tw, 1.05); hp = p.watching ? .1 : 0; }
    hp -= p.sipK * (p.o.mate ? .1 : .4); p.head.rotation.y += (hy - p.head.rotation.y) * q; p.head.rotation.x += (hp - p.head.rotation.x) * q; p.hip.rotation.y += (tw - p.hip.rotation.y) * q;
    p.torso.scale.y = 1 + Math.sin(clock * 1.7 + p.ph0) * .012;
    if (p.sipK > .02) {   // o braço direito leva a lata (ou a cuia) até a boca: alvo da mão calculado a partir da boca
      const a = p.arms[1], k = p.sipK, sc = p.root.scale.x, th = -k * (p.o.mate ? .3 : 1.05);
      m1.copy(p.o.mate ? TIPM : TIPC).applyAxisAngle(XA, th).divideScalar(sc);
      m2.copy(MOUTH).applyEuler(p.head.rotation).add(p.head.position).sub(m1); m2.y -= .05 / sc; m2.sub(a.sh.position);
      const dist = Math.min(m2.length(), L1 + L2 - .01), ca2 = (L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), sa2 = Math.sqrt(Math.max(0, 1 - ca2 * ca2));
      m3.copy(m2).normalize(); m4.copy(POLE).addScaledVector(m3, -POLE.dot(m3)).normalize();
      m5.copy(m3).multiplyScalar(L1 * ca2).addScaledVector(m4, L1 * sa2);
      q1.setFromUnitVectors(DOWN, m4.copy(m5).normalize());
      m3.multiplyScalar(dist).sub(m5).normalize().applyQuaternion(q2.copy(q1).invert()); q3.setFromUnitVectors(DOWN, m3);
      a.sh.quaternion.slerp(q1, k); a.elb.quaternion.slerp(q3, k);
    }
    p.chairK += (p.chairTo - p.chairK) * q; p.chair.position.z = p.cz - p.f * .5 * p.chairK; p.chair.rotation.y = p.seat.a + p.chairK * .5;
    p.canK += ((p.canHold ? 1 : 0) - p.canK) * Math.min(1, dt * 11); p.root.updateMatrixWorld(true); p.arms[1].hand.getWorldPosition(v3); v3.y += .05;
    p.can.position.lerpVectors(p.home, v3, p.canK); p.can.rotation.y = p.a; p.can.rotation.x = -p.sipK * (p.o.mate ? .3 : 1.05);
  }
  function step(dt) {
    clock += dt; blink = (blink + dt) % 1.1;
    for (const p of people) tick(p, dt);
    if (chatNow) { const c = chatNow; c.t += dt; const who = Math.floor(c.t / 1.3) % 2 ? c.b : c.a; who.skull.getWorldPosition(v3); bubble.position.set(v3.x, v3.y + .4, v3.z); bubble.visible = true; if (c.t >= c.d) { chatNow = null; bubble.visible = false; } }
    boatT -= dt; if (boatT <= 0 && boats.length < 2) { spawn(); boatT = rnd(9, 22); }
    for (let i = boats.length - 1; i >= 0; i--) { const b = boats[i]; b.g.position.z += b.dir * b.v * dt; b.g.position.y = LANES[b.lane][0] - .04 + Math.sin(clock * 1.3 + b.ph) * .012; b.g.rotation.z = Math.sin(clock * 1.1 + b.ph) * .03; if (b.g.position.z > 9.5 || b.g.position.z < -11.5) { room.remove(b.g); boats.splice(i, 1); } }
    // a tocha do polo industrial acende de vez em quando
    flareT -= dt; if (flareT <= 0) { flareOn = !flareOn; flareT = flareOn ? rnd(5, 10) : rnd(14, 34); }
    flareK += ((flareOn ? 1 : 0) - flareK) * Math.min(1, dt * 2.5); { const s = flareK * (.75 + .18 * Math.sin(clock * 23) + .1 * Math.sin(clock * 37.7)) * (env.night ? 1.25 : 1); flame.scale.set(.3 * s + .001, .66 * s + .001, 1); flame.material.opacity = Math.min(1, flareK * 1.2); }
    for (const p of people) tickPC(p, dt);
    rip.t.offset.x += dt * .006; rains.forEach((m, i) => { if (m.visible) m.material.map.offset.y += dt * (i ? 1.6 : 2.4); });
    if (env.storm) hemi.intensity = Math.random() < dt * .12 ? env.hi + 3 : hemi.intensity + (env.hi - hemi.intensity) * Math.min(1, dt * 8);
    if (!drag) yawC += (yaw + (touched ? 0 : Math.sin(clock * .2) * .05) - yawC) * Math.min(1, dt * 4);
  }
  const tags = people.map(p => { const e = document.createElement('span'); e.className = p.o.me ? 'who me' : 'who'; e.textContent = p.o.name; e.hidden = true; host.append(e); return e; });
  const tagAll = () => {
    const w = host.clientWidth, h = host.clientHeight, put = [];
    const list = people.map((p, i) => { p.head.getWorldPosition(vt); vt.y += .46; const d = vt.distanceTo(cam.position); vt.project(cam); return { e: tags[i], d, x: (vt.x + 1) / 2 * w, y: (1 - vt.y) / 2 * h, on: vt.z < 1 && d > 1.8 && Math.abs(vt.x) < 1.05 && Math.abs(vt.y) < 1 }; });
    // o mais perto da câmera fica no lugar; os de trás sobem quando encostam em outro nome
    for (const t of list.sort((a, b) => a.d - b.d)) {
      const e = t.e; if (e.hidden === t.on) e.hidden = !t.on; if (!t.on) continue;
      const hw = (e.w ||= e.offsetWidth) / 2 + 3; let y = t.y;
      for (let n = 0; n < 5 && put.some(q => Math.abs(q.x - t.x) < q.hw + hw && Math.abs(q.y - y) < 21); n++) y -= 21;
      if (y < (w < 480 ? 74 : 44)) { e.hidden = true; continue; }   // não cobre a faixa do topo
      put.push({ x: t.x, y, hw }); e.style.transform = `translate(-50%,-100%) translate(${t.x.toFixed(1)}px,${y.toFixed(1)}px)`;
    }
  };
  function draw(dt = 0) { aim(dt); renderer.render(scene, cam); tagAll(); }
  let visible = true, raf = 0, last = 0, speed = 1;
  const loop = now => { raf = 0; const dt = Math.min(.05, (now - last) / 1000 || 0) * speed; last = now; step(dt); draw(dt); if (visible && !document.hidden) raf = requestAnimationFrame(loop); };
  const wake = () => { if (!calm && visible && !document.hidden && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  function still() { if (calm) { yawC = yaw; snap = true; for (const p of people) tick(p, 0); draw(); } else if (!raf) { snap = true; draw(); } }
  new IntersectionObserver(e => { visible = e.at(-1).isIntersecting; wake(); }).observe(host);
  document.addEventListener('visibilitychange', wake);
  new ResizeObserver(() => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = aspect = w / h; cam.updateProjectionMatrix(); still(); }).observe(host);

  // clicar em alguém leva a câmera para trás da pessoa; arrastar olha em volta
  const ray = new T.Raycaster(), ndc = new T.Vector2(), roots = people.map(p => p.root);
  const pick = e => { const r = el.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, cam); let o = ray.intersectObjects(roots, true)[0]?.object; while (o && o.userData.pi == null) o = o.parent; return o ? o.userData.pi : -1; };
  let hoverT = 0;
  el.addEventListener('pointerdown', e => { drag = { x: e.clientX, yaw, moved: false }; });
  el.addEventListener('pointerup', e => { if (drag && !drag.moved) { const i = pick(e); if (i >= 0) setCam(i + 1); } });
  addEventListener('pointerup', () => { drag = null; }); addEventListener('pointercancel', () => { drag = null; });
  addEventListener('pointermove', e => {
    if (!drag) { if (e.target === el && e.timeStamp - hoverT > 90) { hoverT = e.timeStamp; el.style.cursor = pick(e) >= 0 ? 'pointer' : 'grab'; } return; }
    const dx = e.clientX - drag.x; if (Math.abs(dx) < 5) return; drag.moved = touched = true; yaw = yawC = Math.max(-.75, Math.min(.75, drag.yaw + dx * .004)); still();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && camId && document.getElementById('detail')?.hidden !== false) setCam(0); });

  // sem animação: uma cena parada, com um barco passando, alguém na janela e a tocha acesa
  if (calm) {
    const b = spawn(1); b.g.position.z = -1.2; flame.scale.set(.26, .58, 1); flame.material.opacity = 1;
    Object.assign(p2, { sit: 0, sitK: 0, a: Math.PI / 2, aTo: Math.PI / 2, armT: [POSE.down, POSE.hold], canHold: true, canK: 1, chairTo: 1, chairK: 1, watching: true, typing: false });
    p2.arms[0].cur = [...POSE.down]; p2.arms[1].cur = [...POSE.hold]; p2.root.position.set(WX, 0, SPOTS[1]);
  }
  // para testes: ?sala=hora-nuvens-chuva-velocidade-câmera, por exemplo ?sala=19.5-0.3-0-1-2
  const dbg = new URLSearchParams(location.search).get('sala');
  if (dbg) { const [hh, cl, rn, sp, cm] = dbg.split('-').map(Number), d = new Date(); d.setUTCHours(Math.floor(hh) + 3, hh % 1 * 60, 0, 0); env.at = +d; env.cloud = cl || 0; env.rain = rn || 0; speed = sp || 1; if (cm) setCam(cm); }
  window.office = { board() {}, cam: setCam, hold: v => { hold = v; }, screens: () => people.map(p => [p.pc.chat.t.c.toDataURL('image/jpeg', .8), ...p.pc.webs.map(w => (w.t ?? [brave, sEloom, sSol, sZap][[drawBrave, drawEloom, drawSol, drawZap].indexOf(w.draw)]).c.toDataURL('image/jpeg', .8))]), pcs: () => people.map(p => [p.pc.stage, p.pc.chat.n, p.pc.chat.ph, p.pc.webs.map(w => w.st.page).join('/'), p.away ? 'fora' : p.seq.length ? 'gole' : p.talk ? 'papo' : 'pc'].join(' ')), trip: i => trip(people[i]), sip: i => { const q = people[i]; if (!q.seq.length && !q.away) q.seq.push(...sipSeq()); }, look: (pos, at, hf = 50) => { CAMS[7] = { label: 'Teste', pos, at, hf }; setCam(7); }, state: () => ({ env: { ...env }, cam: camId, sip: people.map(p => +p.sipK.toFixed(2)), boats: boats.length, away: people.filter(p => p.away).length, chat: !!chatNow, flare: +flareK.toFixed(2), slide: slideN, tab, yaw: yawC, people: people.map(p => [+p.root.position.x.toFixed(2), +p.root.position.z.toFixed(2), +p.sitK.toFixed(2)]) }) };
  const all = () => { drawLock(); for (const p of people) { drawChat(p.pc.chat); for (const w of p.pc.webs) w.draw(w); } tvs.forEach((_, j) => drawTV(j)); };
  all(); refresh(); if (!dbg) weather(); wake();
  setInterval(() => { refresh(); drawLock(); }, 60000); if (!dbg) setInterval(weather, 15 * 60000);
  setInterval(() => { slideN++; tvs.forEach((_, j) => drawTV(j)); still(); }, 6000);
  document.fonts?.ready.then(() => { all(); still(); });
}
window.office ??= { board() {} };
}
