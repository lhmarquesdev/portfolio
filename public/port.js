// Pátio 3D: produção e homologação têm cada uma o seu proxy reverso e os seus containers.
// Os devs mandam pull requests; depois da minha aprovação a alteração entra na homologação.
// Um deploy traz a versão da homologação pelo guindaste e um caminhão leva o container antigo.
// O meu avatar anda entre a revisão, o painel da homologação e o painel da produção.
// Expõe window.port.{select, pr, approve, reject, stage, promote, go, act, say}. Sem WebGL a página segue com o desenho estático.
{
const host = document.getElementById('scene');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const T = window.THREE;
const SYS = window.SYSTEMS;
let renderer;
try { renderer = T && new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { renderer = null; }
if (renderer) {
  document.documentElement.classList.add('has3d');
  host.prepend(renderer.domElement);
  const small = innerWidth < 820;
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
  renderer.shadowMap.enabled = !small;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();
  scene.fog = new T.Fog(0x05181d, 52, 124);
  const cam = new T.PerspectiveCamera(32, 1, 0.1, 220);
  scene.add(new T.HemisphereLight(0xbfeff5, 0x0a2a30, 1.5));
  const sun = new T.DirectionalLight(0xffffff, 2.4);
  sun.position.set(-14, 30, 16); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 36, bottom: -36, far: 110 });
  scene.add(sun);
  const world = new T.Group(); scene.add(world);
  const std = (color, extra) => new T.MeshStandardMaterial({ color, roughness: .72, metalness: .18, ...extra });
  const glow = color => new T.MeshBasicMaterial({ color });
  const box = (w, h, d, m, x, y, z, parent = world) => {
    const o = new T.Mesh(new T.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o;
  };
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
  const seg = (t, a, b) => ease(clamp((t - a) / (b - a)));

  // chão
  const ground = new T.Mesh(new T.PlaneGeometry(300, 220), std(0x08262d, { roughness: .95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; world.add(ground);
  const grid = new T.GridHelper(300, 120, 0x14505c, 0x0e3a43); grid.position.y = .02; world.add(grid);

  // medidas do pátio
  const GATE = -13, PX = 2, GAP = 4.7, Z = i => (i - 2) * GAP;
  const HS = .58, H = i => ({ x: PX + (i < 3 ? -3 : 3), z: 17.8 + (i < 3 ? i * 2.5 : (i - 3) * 2.5 + 1.25) });
  const TRUCK_STOP = PX + 13.7, TRUCK_OUT = 60;

  const label = (text, w, h, size, bg, fg = '#fff') => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
    g.fillStyle = fg; g.font = `700 ${size}px "Barlow Condensed", "Arial Narrow", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, w / 2, h / 2 + size * .04);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  };
  const plate = (w, h) => new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ transparent: true, depthWrite: false }));

  // portão do proxy
  const dark = std(0x123f49), hot = glow(0xff5a36), cyan = glow(0x35c3d6);
  for (const z of [-4.6, 4.6]) { box(1.6, 7, 1.2, dark, GATE, 3.5, z); box(.12, 6.6, .3, cyan, GATE - .82, 3.5, z); }
  box(2, 1.9, 11, dark, GATE, 7.2, 0);
  box(.14, .14, 10.4, hot, GATE - 1.02, 6.3, 0);
  const sign = plate(8.6, 1.5); sign.position.set(GATE + 1.4, 9.1, -1.6); sign.rotation.y = -.2; world.add(sign);
  const scan = new T.Mesh(new T.PlaneGeometry(8, 6), new T.MeshBasicMaterial({ color: 0x35c3d6, transparent: true, opacity: .13, side: T.DoubleSide, depthWrite: false }));
  scan.rotation.y = Math.PI / 2; scan.position.set(GATE, 3.1, 0); world.add(scan);
  // nomes dos ambientes no chão
  const floor = (w, h, x, z) => { const p = plate(w, h); p.rotation.x = -Math.PI / 2; p.position.set(x, .07, z); world.add(p); return p; };
  const prodSign = floor(11, 1.7, PX, 13.1), hmlSign = floor(12, 1.6, PX + 3.4, 27);
  // base da homologação
  const hmlPad = new T.Mesh(new T.PlaneGeometry(21.6, 9.6), new T.MeshBasicMaterial({ color: 0x35c3d6, transparent: true, opacity: .09, depthWrite: false }));
  hmlPad.rotation.x = -Math.PI / 2; hmlPad.position.set(PX - 3.55, .05, 20.9); world.add(hmlPad);
  const hmlEdge = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(21.6, .02, 9.6)), new T.LineBasicMaterial({ color: 0x35c3d6, transparent: true, opacity: .8 }));
  hmlEdge.position.set(PX - 3.55, .06, 20.9); world.add(hmlEdge);
  // proxy reverso da homologação: o ambiente tem a própria porta de entrada
  const HG = PX - 11.6, HZ = 20.9, hgate = new T.Group(); hgate.position.set(HG, 0, HZ); hgate.scale.setScalar(HS); world.add(hgate);
  for (const z of [-4.6, 4.6]) { box(1.6, 7, 1.2, dark, 0, 3.5, z, hgate); box(.12, 6.6, .3, cyan, -.82, 3.5, z, hgate); }
  box(2, 1.9, 11, dark, 0, 7.2, 0, hgate); box(.14, .14, 10.4, cyan, -1.02, 6.3, 0, hgate);
  const hscan = new T.Mesh(new T.PlaneGeometry(8, 6), new T.MeshBasicMaterial({ color: 0x35c3d6, transparent: true, opacity: .13, side: T.DoubleSide, depthWrite: false }));
  hscan.rotation.y = Math.PI / 2; hscan.position.set(0, 3.1, 0); hgate.add(hscan);
  const hsign = plate(7.4, 1.05); hsign.position.set(HG + .9, 5.95, HZ - .9); hsign.rotation.y = -.2; world.add(hsign);
  const hentry = new T.Mesh(new T.BoxGeometry(70, .06, .1), glow(0x2a7885)); hentry.position.set(HG - 35, .1, HZ); world.add(hentry);

  // containers
  const skin = (s, version, w = 1024, h = 330) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    g.fillStyle = s.color; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 32) { g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 20, 14, 10, h - 28); g.fillStyle = 'rgba(255,255,255,.13)'; g.fillRect(x, 14, 5, h - 28); }
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, 0, w, 14); g.fillRect(0, h - 14, w, 14);
    g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = 'left';
    let size = 170; do { g.font = `700 ${size -= 6}px "Barlow Condensed", "Arial Narrow", sans-serif`; } while (g.measureText(s.name).width > w - 110);
    g.fillText(s.name, 50, h * .47);
    g.font = '600 46px "Barlow Condensed", sans-serif'; g.textAlign = 'right'; g.fillText(version, w - 44, h - 46);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  };
  const geo = new T.BoxGeometry(8.4, 2.8, 3);
  const makeBox = (s, version) => {
    const side = std(0xffffff, { map: skin(s, version) }), top = std(0xffffff, { map: skin(s, '') }), end = std(new T.Color(s.color).multiplyScalar(.8));
    const m = new T.Mesh(geo, [end, end, top, end, side, side]); m.castShadow = m.receiveShadow = true; return m;
  };
  const tint = (m, r, g = 0) => { for (const x of m.material) x.emissive.setRGB(r, g, g); };
  const fade = (m, o) => { for (const x of m.material) { x.transparent = o < 1; x.opacity = o; } };
  const bays = SYS.map((s, i) => {
    const g = new T.Group(); g.position.set(PX, 0, Z(i)); world.add(g);
    const color = new T.Color(s.color).lerp(new T.Color(0xffffff), .25);
    const pad = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(9.6, .02, 3.9)), new T.LineBasicMaterial({ color, transparent: true, opacity: .7 })); pad.position.y = .06; g.add(pad);
    const curve = new T.CatmullRomCurve3([[GATE, Z(i) * 0], [GATE + 2.4, Z(i) * .12], [GATE + 6, Z(i) * .9], [PX - 6, Z(i)], [PX - 4.2, Z(i)]].map(([x, z]) => new T.Vector3(x, .1, z)));
    const lane = new T.Mesh(new T.TubeGeometry(curve, 48, .055, 5), new T.MeshBasicMaterial({ color, transparent: true, opacity: .55 })); world.add(lane);
    const h = new T.Group(); h.position.set(H(i).x, 0, H(i).z); h.scale.setScalar(HS); world.add(h);
    const hz = H(i).z, hx = H(i).x - 8.4 * HS / 2 - .45;
    const hcurve = new T.CatmullRomCurve3([[HG, HZ], [HG + 1.3, HZ + (hz - HZ) * .12], [HG + 3.4, HZ + (hz - HZ) * .92], [hx - .8, hz], [hx, hz]].map(([x, z]) => new T.Vector3(x, .1, z)));
    const hlane = new T.Mesh(new T.TubeGeometry(hcurve, 40, .04, 5), new T.MeshBasicMaterial({ color, transparent: true, opacity: .5 })); world.add(hlane);
    return { i, s, group: g, hml: h, curve, lane, hcurve, hlane, pad, color, lift: 0, pulse: 0, version: 'v1.0.0', hmlVersion: 'v1.0.0', drop: 0 };
  });
  const entry = new T.Mesh(new T.BoxGeometry(70, .06, .12), glow(0x2a7885)); entry.position.set(GATE - 35, .1, 0); world.add(entry);

  // guindaste de pórtico: cobre a produção e a homologação
  const steel = std(0xd8431f, { roughness: .5 }), Z0 = -12.8, Z1 = 29.4, ZM = (Z0 + Z1) / 2, ZL = Z1 - Z0;
  for (const z of [Z0, Z1]) { for (const x of [PX - 5.2, PX + 5.2]) box(.55, 11, .55, steel, x, 5.5, z); box(11, .5, .55, steel, PX, 10.6, z); }
  box(.55, .7, ZL + .6, steel, PX - 1, 11.1, ZM); box(.55, .7, ZL + .6, steel, PX + 1, 11.1, ZM);
  const trolley = new T.Group(); trolley.position.set(PX, 10.9, 4); world.add(trolley);
  box(3, .7, 1.8, std(0xe8f6f7), 0, .3, 0, trolley);
  const cable = new T.Mesh(new T.BoxGeometry(.06, 1, .06), glow(0x8fb3b9)), cable2 = cable.clone();
  cable.position.x = -1; cable2.position.x = 1; trolley.add(cable, cable2);
  const hook = box(4.4, .25, 1.4, std(0x9dbfc5), 0, -2, 0, trolley);
  const setHook = y => { hook.position.y = y; for (const c of [cable, cable2]) { c.scale.y = -y; c.position.y = y / 2; } }; setHook(-1.6);

  // caminhão: entra de ré pela faixa do sistema e leva o container antigo
  const truck = new T.Group(); truck.position.set(TRUCK_OUT, 0, 0); truck.visible = false; world.add(truck);
  const tyre = std(0x0c1417, { roughness: .9 }), cabM = std(0xffb020, { roughness: .45 });
  box(8.9, .34, 2.9, std(0x24525c), -4.6, .86, 0, truck); box(2.5, .3, 2.2, std(0x163a42), .9, .7, 0, truck);
  box(2.3, 2.5, 2.8, cabM, 1.5, 1.95, 0, truck); box(.1, 1, 2.5, glow(0x0a2a30), 2.66, 2.45, 0, truck);
  box(.08, .3, .5, glow(0xffd27a), 2.67, 1.1, -.95, truck); box(.08, .3, .5, glow(0xffd27a), 2.67, 1.1, .95, truck);
  for (const x of [-8, -6.6, -1.9, 1.6]) for (const z of [-1.3, 1.3]) { const w = new T.Mesh(new T.CylinderGeometry(.56, .56, .5, 14), tyre); w.rotation.x = Math.PI / 2; w.position.set(x, .56, z); w.castShadow = true; truck.add(w); }

  // devs, revisão e pull request: a alteração só entra na homologação depois que eu aprovo
  const BX = PX + 13, DX = PX + 21, PZ = 23.4, jeans = std(0x22445a), skinM = std(0xd9a57f), hairM = std(0x22150e);
  const person = (x, z, shirt, ry, k, parent = world) => {
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(k); parent.add(g);
    box(.74, 1, .46, std(shirt), 0, 1.5, 0, g); box(.3, 1, .36, jeans, -.2, .5, 0, g); box(.3, 1, .36, jeans, .2, .5, 0, g);
    const h = new T.Mesh(new T.SphereGeometry(.34, 14, 10), skinM); h.position.y = 2.38; h.castShadow = true; g.add(h);
    const hr = new T.Mesh(new T.SphereGeometry(.36, 14, 10, 0, Math.PI * 2, 0, Math.PI * .5), hairM); hr.position.y = 2.42; g.add(hr); return g;
  };
  const desk = std(0x7b4a2b), deskD = std(0x56321c), DS = 1.55;
  const devs = [PZ - 4.2, PZ, PZ + 4.2].map((z, k) => {
    const st = new T.Group(); st.position.set(DX, 0, z); st.scale.setScalar(DS); world.add(st);
    box(1.3, .14, 2.1, desk, 0, 1.05, 0, st); box(1.1, 1, .14, deskD, 0, .5, -.9, st); box(1.1, 1, .14, deskD, 0, .5, .9, st);
    box(.6, .06, .9, dark, .05, 1.15, 0, st); box(.06, .62, .9, glow([0x6fdcea, 0xe8f6f7, 0x35c3d6][k]), -.3, 1.48, 0, st);
    return { z, hop: 0, g: person(1.2, 0, [0x8fb3b9, 0x35c3d6, 0xe8f6f7][k], -Math.PI / 2, 1, st) };
  });
  // meu avatar: cabelo cacheado, cavanhaque, camisa azul-marinho e headset
  const figure = (x, z, ry, k) => {
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(k); world.add(g);
    const shirt = std(0x2c3a66), sk = std(0xc8946f), hm = std(0x14100e, { roughness: .95 }), hs = std(0x0b1215);
    box(.8, 1.02, .46, shirt, 0, 1.5, 0, g); box(.16, .09, .02, glow(0x35c3d6), .2, 1.74, .24, g);
    const limb = (m, w, h, d, px, py) => { const p = new T.Group(); p.position.set(px, py, 0); g.add(p); box(w, h, d, m, 0, -h / 2, 0, p); return p; };
    const legL = limb(jeans, .3, 1, .36, -.2, 1), legR = limb(jeans, .3, 1, .36, .2, 1);
    const armL = limb(shirt, .22, .86, .26, -.52, 1.96), armR = limb(shirt, .22, .86, .26, .52, 1.96);
    for (const a of [armL, armR]) box(.2, .2, .24, sk, 0, -.95, 0, a);
    const head = new T.Group(); head.position.y = 2.4; g.add(head);
    const h = new T.Mesh(new T.SphereGeometry(.36, 16, 12), sk); h.castShadow = true; head.add(h);
    for (const [cx, cy, cz, r] of [[0, .3, 0, .2], [-.2, .24, .06, .17], [.2, .24, .06, .17], [-.12, .3, -.14, .18], [.12, .3, -.14, .18], [0, .27, .2, .16], [-.27, .12, -.05, .14], [.27, .12, -.05, .14], [0, .16, -.27, .17], [-.16, .31, .16, .14], [.16, .31, .16, .14], [0, .4, -.02, .16]]) {
      const c = new T.Mesh(new T.SphereGeometry(r, 9, 7), hm); c.position.set(cx, cy, cz); c.castShadow = true; head.add(c);
    }
    box(.2, .13, .08, hm, 0, -.25, .29, head); box(.22, .04, .06, hm, 0, -.11, .33, head);
    for (const sx of [-1, 1]) { box(.06, .08, .03, glow(0x14100e), sx * .13, .04, .345, head); box(.1, .22, .2, hs, sx * .4, -.02, 0, head); }
    const band = new T.Mesh(new T.TorusGeometry(.43, .035, 6, 16, Math.PI), hs); band.position.y = .02; head.add(band);
    box(.03, .03, .28, hs, -.4, -.15, .15, head);
    const tablet = box(.46, .32, .04, glow(0xe8f6f7), 0, -1.02, .2, armR); tablet.visible = false;
    return { g, legL, legR, armL, armR, head, tablet };
  };
  // painéis de onde eu disparo os deploys
  const panel = (x, z, color) => { box(.9, 1.5, 1.3, dark, x, .75, z); const p = box(.5, .08, 1.1, glow(color), x + .1, 1.56, z); p.rotation.z = -.5; };
  panel(10.9, 24.4, 0x35c3d6); panel(10.3, 12.6, 0xff5a36);
  const NODES = { review: [BX, PZ + 3, Math.PI], way: [12.2, 26.7], hml: [12.5, 24.4, -Math.PI / 2], prod: [11.9, 12.6, -2.35] }, ORDER = ['review', 'way', 'hml', 'prod'];
  const me = { ...figure(BX, PZ + 3, Math.PI, 2.3), at: 'review', path: [], face: Math.PI, res: null, act: 'idle', until: 0, ph: 0, pose: [0, 0, 0, 0, 0] };
  // poses: braço esquerdo, braço direito, aceno do braço direito, cabeça para baixo, cabeça para os lados
  const POSES = {
    idle: c => [Math.sin(c * 1.3) * .05, -Math.sin(c * 1.3) * .05, 0, 0, Math.sin(c * .6) * .25],
    read: () => [-.2, -1.15, 0, .3, 0],
    yes: c => [0, -2.9 + Math.sin(c * 9) * .14, 0, -.12, 0],
    no: c => [0, -1.5, Math.sin(c * 10) * .55, 0, Math.sin(c * 10) * .4],
    press: () => [0, -1.3, 0, .12, 0],
    watch: () => [-.35, -.35, 0, -.05, 0],
    worry: c => [-2.75, -2.75, 0, .14, Math.sin(c * 7) * .2],
    cheer: c => [-3 + Math.sin(c * 10) * .22, -3 - Math.sin(c * 10) * .22, 0, -.2, 0],
  };
  function stepMe(dt) {
    const g = me.g, tgt = me.path[0];
    if (tgt) {
      const [tx, tz] = NODES[tgt], dx = tx - g.position.x, dz = tz - g.position.z, d = Math.hypot(dx, dz), v = 6.4 * dt;
      if (d > .01) me.face = Math.atan2(dx, dz);
      if (d <= v) { g.position.x = tx; g.position.z = tz; me.path.shift(); if (!me.path.length) { me.face = NODES[tgt][2] ?? me.face; const r = me.res; me.res = null; r?.(); } }
      else { g.position.x += dx / d * v; g.position.z += dz / d * v; }
      me.ph += dt * 9.5;
    }
    let dr = me.face - g.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); g.rotation.y += dr * Math.min(1, dt * 9);
    if (!tgt && me.until && clock > me.until) { me.act = 'idle'; me.until = 0; }
    const sw = tgt ? Math.sin(me.ph) * .75 : 0, to = tgt ? [sw, -sw, 0, 0, 0] : POSES[me.act](clock), k = Math.min(1, dt * 12);
    me.pose = me.pose.map((p, i) => p + (to[i] - p) * k);
    me.armL.rotation.x = me.pose[0]; me.armR.rotation.x = me.pose[1]; me.armR.rotation.z = me.pose[2]; me.head.rotation.x = me.pose[3]; me.head.rotation.y = me.pose[4];
    me.legL.rotation.x = -sw; me.legR.rotation.x = sw;
    g.position.y = tgt ? Math.abs(Math.sin(me.ph)) * .12 : me.act === 'cheer' ? Math.abs(Math.sin(clock * 8)) * .3 : 0;
    me.tablet.visible = !tgt && me.act === 'read';
  }
  // balões em HTML presos ao meu avatar e ao dev da vez
  const tag = () => { const e = document.createElement('p'); e.className = 'say'; e.hidden = true; host.append(e); return e; };
  const sayMe = tag(), sayDev = tag(), v3 = new T.Vector3(); let devK = 0;
  const pin = (e, obj, y) => {
    if (e.hidden) return; obj.getWorldPosition(v3); v3.y += y; v3.project(cam);
    const w = host.clientWidth, h = host.clientHeight, hw = e.offsetWidth / 2 + 6;
    e.style.transform = `translate(-50%,-100%) translate(${Math.max(hw, Math.min(w - hw, (v3.x + 1) / 2 * w)).toFixed(1)}px,${Math.max(e.offsetHeight + 6, (1 - v3.y) / 2 * h).toFixed(1)}px)`;
  };
  box(.4, 2.2, .4, dark, BX - 1.6, 1.1, PZ - 2.4);
  const gateArm = new T.Group(); gateArm.position.set(BX - 1.6, 2.1, PZ - 2.4); world.add(gateArm); box(.22, .22, 4.6, hot, 0, 0, 2.4, gateArm);
  const lamp = box(.5, .5, .5, new T.MeshBasicMaterial({ color: 0xff5a36 }), BX - 1.6, 2.7, PZ - 2.4);
  box(DX - 1 - (PX + 7.4), .05, .12, glow(0x8fb3b9), (DX - 1 + PX + 7.4) / 2, .1, PZ);
  const devSign = floor(7.6, 2, DX + .6, PZ + 8.2), revSign = floor(12, 1.75, BX + 1.4, PZ + 6.4);
  const prGeo = new T.BoxGeometry(1.5, 1.5, 1.5), STOP = new T.Vector3(BX + 1.6, 1.1, PZ);
  const HV = new T.Vector3(9.7, 3.3, 21.3);
  let pr = null, gateOpen = 0, hj = null;

  // pacotes
  const N = small ? 26 : 46, pk = new T.InstancedMesh(new T.BoxGeometry(.42, .42, .42), new T.MeshBasicMaterial({ color: 0xffffff }), N);
  pk.frustumCulled = false; world.add(pk);
  const packets = Array.from({ length: N }, (_, i) => ({ t: -i / N * 1.9, to: i % 5, v: .16 + (i * 37 % 10) / 160 }));
  const NH = small ? 10 : 18, hpk = new T.InstancedMesh(new T.BoxGeometry(.27, .27, .27), new T.MeshBasicMaterial({ color: 0xffffff }), NH);
  hpk.frustumCulled = false; world.add(hpk);
  const hpackets = Array.from({ length: NH }, (_, i) => ({ t: i / NH * 1.98, to: i % 5, v: .13 + (i * 29 % 10) / 190 }));
  const dummy = new T.Object3D(), white = new T.Color(0xe8f6f7), p3 = new T.Vector3();

  let selected = -1, hover = -1, job = null;
  const yaw = { v: 0, to: 0 }, tilt = { v: 0, to: 0 };
  const paint = () => {
    sign.material.map = label('PROXY REVERSO', 1024, 178, 150, null, '#e8f6f7'); sign.material.needsUpdate = true;
    prodSign.material.map = label('PRODUÇÃO', 1024, 158, 150, null, '#ff8a6c'); prodSign.material.needsUpdate = true;
    hmlSign.material.map = label('HOMOLOGAÇÃO', 1024, 134, 128, null, '#6fdcea'); hmlSign.material.needsUpdate = true;
    hsign.material.map = label('PROXY DA HOMOLOGAÇÃO', 1024, 146, 112, null, '#6fdcea'); hsign.material.needsUpdate = true;
    devSign.material.map = label('DEVS', 512, 134, 122, null, '#e8f6f7'); devSign.material.needsUpdate = true;
    revSign.material.map = label('REVISÃO E APROVAÇÃO', 1024, 148, 112, null, '#ffb9a6'); revSign.material.needsUpdate = true;
    for (const b of bays) {
      if (b.box) b.group.remove(b.box); b.box = makeBox(b.s, b.version); b.box.position.y = 1.5; b.box.userData.i = b.i; b.group.add(b.box);
      if (b.hbox) b.hml.remove(b.hbox); b.hbox = makeBox(b.s, b.hmlVersion); b.hbox.position.y = 1.5; b.hml.add(b.hbox);
    }
  };

  // a câmera acompanha a etapa: revisão, homologação, produção ou o pátio inteiro
  const view = { dist: 66, cx: 6.5 }, FOCUS = { all: [0, 0, 1], review: [10, 11, .5], hml: [2, 9, .62], prod: [1.5, -7, .74] }, foc = [0, 0, 1]; let focTo = FOCUS.all;
  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h;
    const wide = w / h > 1.25, dist = wide ? 66 : 80 * Math.max(1, 1.1 / (w / h)), cx = wide ? 6.5 : 5;
    view.dist = dist; view.cx = cx; view.near = wide ? 1 : 1.35; scene.fog.near = dist * .82; scene.fog.far = dist * 1.95;
    cam.updateProjectionMatrix(); draw();
  };

  // etapas de uma promoção para produção (segundos)
  const K = { truckIn: 1.7, slid: 2.7, lifted: 2.8, over: 4.5, placed: 5.5, checked: 7.2 };
  const phase = (j, name) => { if (!j.seen[name]) { j.seen[name] = true; j.on?.(name); } };
  const finish = j => { job = null; truck.visible = false; truck.position.x = TRUCK_OUT; setHook(-1.6); j.done(); };
  function runJob(j, dt) {
    j.t += dt; const t = j.t, b = bays[j.i], hz = H(j.i).z, hx = H(j.i).x - PX, bz = Z(j.i), old = j.old, fresh = j.fresh;
    // caminhão
    truck.visible = true; truck.position.z = bz;
    const leave = j.fail ? seg(t, 9.4, 11) : seg(t, K.checked, K.checked + 1.7);
    truck.position.x = TRUCK_OUT + (TRUCK_STOP - TRUCK_OUT) * seg(t, 0, K.truckIn) + (TRUCK_OUT - TRUCK_STOP) * leave;
    // container antigo: desliza para o caminhão (e volta, no rollback)
    const out = seg(t, K.truckIn, K.slid) - (j.fail ? seg(t, 8.4, 9.4) : 0);
    old.position.set((TRUCK_STOP - 4.6 - PX) * out + (j.fail ? 0 : (truck.position.x - TRUCK_STOP)), 1.5 + .93 * Math.min(1, out * 2.2), 0);
    if (t >= K.truckIn) phase(j, 'unload');
    // guindaste
    const toHml = seg(t, 0, 1.3), toBay = seg(t, K.lifted, K.over);
    trolley.position.z = j.z0 + (hz - j.z0) * toHml + (bz - hz) * toBay;
    const grab = seg(t, 1.3, 2), rise = seg(t, 2, K.lifted), lower = seg(t, K.over, K.placed), up = seg(t, K.placed, K.placed + .8);
    let y = -1.6 - grab * 7.5 + rise * 7.5 - lower * 6.2 + up * 6.2;
    const g2 = seg(t, K.checked, 7.8), r2 = seg(t, 7.8, 8.6);
    if (j.fail && t >= K.checked) y = -1.6 - g2 * 6.2 + r2 * 6.2;
    if (t >= 2) phase(j, 'crane');
    if (!j.placed) {
      // a cópia nasce do container da homologação e cresce enquanto sobe
      fresh.visible = t >= 2; const k = HS + (1 - HS) * rise;
      fresh.scale.setScalar(k); fresh.position.set(hx * (1 - seg(t, 2, K.lifted + .6)), y - .13 - 1.4 * k, 0);
      if (t >= K.placed) { j.placed = true; trolley.remove(fresh); fresh.scale.setScalar(1); fresh.position.set(0, 1.5, 0); b.group.add(fresh); b.pulse = 1.8; phase(j, 'placed'); }
    }
    if (j.placed && !j.fail) b.pulse = Math.max(b.pulse, t < K.checked ? .5 + .5 * Math.sin(t * 9) : 0);
    if (!j.fail) {
      if (t >= K.checked) phase(j, 'ok');
      if (t >= K.checked + 1.7) { b.group.remove(old); b.box = fresh; b.version = j.version; finish(j); }
    } else {
      if (j.placed && t < 8.2) tint(fresh, t >= K.checked - .9 ? .35 + .35 * Math.sin(t * 16) : 0);
      if (t >= K.checked) phase(j, 'rollback');
      if (t >= 7.8 && j.placed && fresh.parent) { fresh.position.y = 1.5 + r2 * 6.2; fresh.scale.setScalar(1 - seg(t, 8.1, 8.7) * .999); if (t >= 8.7) b.group.remove(fresh); }
      if (t >= 11) { old.position.set(0, 1.5, 0); b.box = old; finish(j); }
    }
    setHook(Math.min(-1.6, y));
  }

  function runStage(j, dt) {
    j.t += dt; const t = j.t, b = bays[j.i], old = j.old, fresh = j.fresh;
    const up = seg(t, 0, .6) - (j.fail ? seg(t, 3.8, 4.5) : 0);
    old.position.y = 1.5 + 4.8 * up; fade(old, 1 - .6 * up);
    if (t >= 1 && !fresh.visible) { fresh.visible = true; phase(j, 'up'); }
    if (fresh.visible) fresh.scale.setScalar((.2 + .8 * seg(t, 1, 1.5)) * (j.fail ? 1 - seg(t, 3.3, 3.9) * .999 : 1));
    if (t >= 1.5) phase(j, 'check');
    if (!j.fail) {
      tint(fresh, 0, t >= 1.5 && t < 2.9 ? .1 + .1 * Math.sin(t * 10) : 0);
      if (t >= 2.9) { phase(j, 'ok'); old.scale.setScalar(1 - seg(t, 2.9, 3.4) * .999); }
      if (t >= 3.4) { b.hml.remove(old); b.hbox = fresh; b.hmlVersion = j.version; hj = null; j.done(); }
    } else {
      if (t >= 1.5) tint(fresh, t >= 2.2 ? .35 + .35 * Math.sin(t * 16) : 0, t < 2.2 ? .1 + .1 * Math.sin(t * 10) : 0);
      if (t >= 2.9) phase(j, 'rollback');
      if (t >= 3.9 && fresh.parent) b.hml.remove(fresh);
      if (t >= 4.6) { old.position.y = 1.5; fade(old, 1); hj = null; j.done(); }
    }
  }

  let clock = 0;
  function step(dt) {
    clock += dt;
    packets.forEach((p, i) => {
      p.t += dt * p.v;
      if (p.t >= 2) { bays[p.to].pulse = Math.max(bays[p.to].pulse, 1); p.t = 0; p.to = selected >= 0 && i % 2 ? selected : Math.floor(Math.random() * 5); }
      if (p.t < 0) dummy.scale.setScalar(0);
      else if (p.t < 1) { dummy.scale.setScalar(1); dummy.position.set(GATE - 38 * (1 - p.t), .45, Math.sin(i) * .25); pk.setColorAt(i, white); }
      else { bays[p.to].curve.getPoint(ease(p.t - 1) * .5 + (p.t - 1) * .5, p3); dummy.position.set(p3.x, .45, p3.z); pk.setColorAt(i, bays[p.to].color); }
      dummy.updateMatrix(); pk.setMatrixAt(i, dummy.matrix);
    });
    pk.instanceMatrix.needsUpdate = true; if (pk.instanceColor) pk.instanceColor.needsUpdate = true;
    // tráfego da homologação: entra pelo proxy dela e segue até o container de cada sistema
    hpackets.forEach((p, i) => {
      p.t += dt * p.v; if (p.t >= 2) { p.t = 0; p.to = Math.floor(Math.random() * 5); }
      if (p.t < 1) { dummy.position.set(HG - 30 * (1 - p.t), .32, HZ + Math.sin(i) * .15); hpk.setColorAt(i, white); }
      else { bays[p.to].hcurve.getPoint(ease(p.t - 1) * .5 + (p.t - 1) * .5, p3); dummy.position.set(p3.x, .32, p3.z); hpk.setColorAt(i, bays[p.to].color); }
      dummy.scale.setScalar(1); dummy.updateMatrix(); hpk.setMatrixAt(i, dummy.matrix);
    });
    hpk.instanceMatrix.needsUpdate = true; if (hpk.instanceColor) hpk.instanceColor.needsUpdate = true;
    hscan.material.opacity = .11 + Math.sin(clock * 3 + 1) * .04;
    // pull request: sai da mesa do dev, espera na revisão e, aprovado, entra na homologação
    if (pr) {
      pr.t += dt; const m = pr.m, arc = (a, b, k, up) => m.position.set(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k + Math.sin(k * Math.PI) * up, a.z + (b.z - a.z) * k);
      const end = () => { const r = pr.res; pr.res = null; r?.(); };
      if (pr.phase === 'in') { const k = seg(pr.t, .2, 1.9); arc(pr.from, STOP, k, 2); m.rotation.y = k * 6.283; if (k >= 1) { pr.phase = 'wait'; pr.base = STOP; end(); } }
      else if (pr.phase === 'wait' || pr.phase === 'hold') m.position.y = pr.base.y + Math.sin(clock * 4) * .12;
      else if (pr.phase === 'back') { const k = seg(pr.t, .5, 1.9); arc(STOP, pr.from, k, 2); m.rotation.y = -k * 6.283; m.scale.setScalar(1 - seg(pr.t, 1.6, 1.9) * .9); if (pr.t >= 1.9) { world.remove(m); const q = pr; pr = null; q.res?.(); } }
      else if (pr.phase === 'go') { const k = seg(pr.t, .5, 1.8); arc(STOP, HV, k, 3); m.rotation.y = k * 6.283; if (k >= 1) { pr.phase = 'hold'; pr.base = HV; end(); } }
      else { const k = seg(pr.t, .25, 1), to = H(pr.i); p3.set(to.x, 1.2, to.z); arc(HV, p3, k, 1.5); m.rotation.y = k * 6.283; m.scale.setScalar(1 - k * .7); if (k >= 1) { world.remove(m); pr = null; } }
    }
    gateOpen += ((pr && pr.phase === 'go' ? 1 : 0) - gateOpen) * Math.min(1, dt * 5); gateArm.rotation.x = -1.25 * gateOpen; lamp.material.color.setHex(gateOpen > .4 ? 0x5fe0b0 : 0xff5a36);
    devs.forEach((d, k) => { d.hop = Math.max(0, d.hop - dt * .8); d.g.position.y = Math.abs(Math.sin(clock * 3 + k * 2)) * .06 + d.hop * Math.abs(Math.sin(clock * 11)) * .32; });
    scan.material.opacity = .11 + Math.sin(clock * 3) * .04;
    hmlPad.material.opacity = .08 + Math.sin(clock * 1.7) * .025;
    if (hj) runStage(hj, dt);
    stepMe(dt);
    if (job) runJob(job, dt);
    else trolley.position.z += (Math.sin(clock * .22) * 8 - trolley.position.z) * dt * .6;
  }
  function draw(dt = 0) {
    yaw.v += (yaw.to - yaw.v) * Math.min(1, dt * 5 || 1); tilt.v += (tilt.to - tilt.v) * Math.min(1, dt * 5 || 1);
    world.rotation.y = yaw.v; world.rotation.x = tilt.v;
    { const k = Math.min(1, dt * 1.5 || 1); for (let i = 0; i < 3; i++) foc[i] += (focTo[i] - foc[i]) * k; const d = view.dist * (1 - (1 - foc[2]) * (view.near ?? 1)), lx = view.cx + foc[0], lz = 12.5 + foc[1]; cam.position.set(-.36 * d + lx, .5 * d, .74 * d + lz); cam.lookAt(lx, 1, lz); }
    for (const b of bays) {
      const on = b.i === selected || b.i === hover;
      b.lift += ((on ? 1 : 0) - b.lift) * Math.min(1, dt * 7 || 1); b.pulse *= Math.exp(-dt * 3);
      if (b.box && !(job && job.i === b.i)) b.box.position.y = 1.5 + b.lift * 1;
      if (!(hj && hj.i === b.i)) b.hbox.position.y = 1.5 + b.lift * .8;
      b.lane.material.opacity = .4 + b.lift * .5 + Math.min(.4, b.pulse * .3); b.pad.material.opacity = Math.min(1, .5 + b.lift * .5 + b.pulse * .3);
    }
    renderer.render(scene, cam);
    pin(sayMe, me.g, 7.3); pin(sayDev, devs[devK].g, 4.9);
  }
  let visible = true, raf = 0, last = 0;
  const loop = now => { raf = 0; const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; step(dt); draw(dt); if (visible && !document.hidden) raf = requestAnimationFrame(loop); };
  const wake = () => { if (!calm && visible && !document.hidden && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const io = new IntersectionObserver(e => { visible = e.at(-1).isIntersecting; wake(); }); io.observe(host.closest('section') ?? host);   // segue animando enquanto a seção do deploy aparece
  document.addEventListener('visibilitychange', wake);
  new ResizeObserver(resize).observe(host);
  const el = renderer.domElement, ray = new T.Raycaster(), at = new T.Vector2();
  let drag = null;
  const pick = e => {
    const r = el.getBoundingClientRect(); at.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(at, cam);
    const h = ray.intersectObjects(bays.flatMap(b => [b.box, b.hbox]).filter(Boolean))[0]; if (!h) return -1;
    return bays.findIndex(b => b.box === h.object || b.hbox === h.object);
  };
  el.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, yaw: yaw.to, moved: false }; });
  addEventListener('pointerup', e => { if (drag && !drag.moved && e.target === el) { const i = pick(e); if (i >= 0) window.port.onpick?.(i); } drag = null; });
  addEventListener('pointercancel', () => { drag = null; });
  addEventListener('pointermove', e => {
    if (drag) { const dx = e.clientX - drag.x; if (Math.abs(dx) > 5) drag.moved = true; yaw.to = Math.max(-.7, Math.min(.7, drag.yaw + dx * .004)); }
    else if (e.pointerType === 'mouse' && e.target === el) { hover = pick(e); el.style.cursor = hover >= 0 ? 'pointer' : 'grab'; tilt.to = (e.clientY / innerHeight - .5) * .05; }
    else hover = -1;
    if (calm) draw();
  });

  const swap = (b, key, group, version) => { group.remove(b[key]); b[key] = makeBox(b.s, version); b[key].position.y = 1.5; group.add(b[key]); };
  // fora da tela (ou com movimento reduzido) nada fica esperando animação: o resultado entra direto
  const idle = () => calm || !visible || document.hidden;
  window.port = {
    busy: () => !!job,
    select(i) { selected = i; if (calm) draw(); },
    // um dev abre um pull request: o pacote sai da mesa dele e para na revisão
    pr(i, k = Math.floor(Math.random() * devs.length)) {
      if (pr) return Promise.resolve();
      const d = devs[k], m = new T.Mesh(prGeo, new T.MeshBasicMaterial({ map: label('PR', 128, 128, 84, '#e8f6f7', '#05181d') }));
      const from = new T.Vector3(DX - .6, 2.6, d.z); world.add(m); pr = { i, m, from, t: 0, phase: 'in', base: STOP }; devK = k; d.hop = 1;
      if (idle()) { pr.phase = 'wait'; m.position.copy(STOP); draw(); return Promise.resolve(); }
      m.position.copy(from); return new Promise(r => { pr.res = r; });
    },
    // eu recuso: o pacote volta para a mesa do dev
    reject() {
      if (!pr || pr.phase !== 'wait') return Promise.resolve();
      if (idle()) { world.remove(pr.m); pr = null; draw(); return Promise.resolve(); }
      pr.m.material.map = label('PR', 128, 128, 84, '#ff8d73', '#05181d'); pr.m.material.needsUpdate = true;
      pr.phase = 'back'; pr.t = 0; return new Promise(r => { pr.res = r; });
    },
    // eu aprovo: a cancela abre e a alteração segue para a homologação
    approve() {
      if (!pr || pr.phase !== 'wait') return Promise.resolve();
      pr.m.material.map = label('PR', 128, 128, 84, '#5fe0b0', '#05181d'); pr.m.material.needsUpdate = true;
      if (idle()) { pr.phase = 'hold'; pr.base = HV; pr.m.position.copy(HV); draw(); return Promise.resolve(); }
      pr.phase = 'go'; pr.t = 0; return new Promise(r => { pr.res = r; });
    },
    // deploy de homologação; com fail, o teste de saúde falha e o container anterior volta
    stage(i, version, fail = false, on) {
      const b = bays[i];
      if (idle() || hj) {
        if (pr) { world.remove(pr.m); pr = null; }
        for (const p of ['up', 'check', fail ? 'rollback' : 'ok']) on?.(p);
        if (!fail) { b.hmlVersion = version; swap(b, 'hbox', b.hml, version); } draw(); return Promise.resolve();
      }
      return new Promise(done => {
        const fresh = makeBox(b.s, version); fresh.position.y = 1.5; fresh.visible = false; b.hml.add(fresh);
        if (pr) { pr.phase = 'merge'; pr.t = 0; pr.i = i; }
        hj = { i, t: 0, version, fail, on, done, fresh, old: b.hbox, seen: {} };
      });
    },
    // meu avatar: anda até um posto (review, hml, prod), faz um gesto e fala
    go(name) {
      const a = ORDER.indexOf(me.at), b = ORDER.indexOf(name); if (a === b || b < 0) return Promise.resolve();
      me.path = []; for (let k = a; k !== b;) { k += b > a ? 1 : -1; me.path.push(ORDER[k]); } me.at = name;
      if (idle()) { const n = NODES[name]; me.path = []; me.g.position.set(n[0], 0, n[1]); me.face = me.g.rotation.y = n[2]; draw(); return Promise.resolve(); }
      return new Promise(r => { me.res = r; });
    },
    focus(name) { focTo = FOCUS[calm ? 'all' : name] ?? FOCUS.all; },
    act(name, ms = 0) { me.act = POSES[name] ? name : 'idle'; me.until = ms ? clock + ms / 1000 : 0; if (calm) { stepMe(1); draw(); } },
    say(who, text = '', tone = '') { const e = who === 'dev' ? sayDev : sayMe; e.textContent = text; e.className = 'say ' + tone; e.hidden = !text; if (calm || !raf) draw(); },
    // a versão da homologação vai para a produção; com fail, o teste de saúde falha e tudo volta
    promote(i, version, fail = false, on) {
      const b = bays[i]; if (me.at === 'prod') me.face = Math.atan2(PX + 5 - me.g.position.x, Z(i) - me.g.position.z);
      if (idle() || job) { for (const p of ['unload', 'crane', 'placed', fail ? 'rollback' : 'ok']) on?.(p); if (!fail) { b.version = version; swap(b, 'box', b.group, version); b.box.userData.i = i; } draw(); return Promise.resolve(); }
      return new Promise(done => {
        const fresh = makeBox(b.s, version); fresh.userData.i = i; fresh.visible = false; trolley.add(fresh);
        job = { i, t: 0, version, fail, on, done, fresh, old: b.box, z0: trolley.position.z, seen: {}, placed: false };
      });
    },
  };
  paint(); step(0); packets.forEach((p, i) => { p.t = i / N * 1.98; p.to = i % 5; }); step(0); resize(); wake();
  document.fonts?.load('700 40px "Barlow Condensed"').then(() => { paint(); draw(); });
}
{ const no = () => Promise.resolve(); window.port ??= { busy: () => false, select() {}, pr: no, approve: no, reject: no, go: no, act() {}, say() {}, focus() {}, stage(i, v, fail, on) { for (const p of ['up', 'check', fail ? 'rollback' : 'ok']) on?.(p); return no(); }, promote(i, v, fail, on) { for (const p of ['unload', 'crane', 'placed', fail ? 'rollback' : 'ok']) on?.(p); return no(); } }; }
}
