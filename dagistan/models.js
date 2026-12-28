// Ürün modelleri: hem ana sayfadaki canlı 3B sahne hem katalog görselleri buradan üretilir.
(function () {
  const T = THREE, V2 = (x, y) => new T.Vector2(x, y);
  const mat = (c, o) => new T.MeshPhysicalMaterial(Object.assign({ color: new T.Color(c).convertSRGBToLinear(), roughness: .38, metalness: 0, clearcoat: .35, clearcoatRoughness: .3 }, o));
  const mesh = (g, m) => new T.Mesh(g, m);
  const cyl = (r, h, m, r2, seg) => mesh(new T.CylinderGeometry(r, r2 === undefined ? r : r2, h, seg || 72), m);
  const at = (o, x, y, z) => { o.position.set(x, y, z || 0); return o; };
  const lathe = (pts, m) => mesh(new T.LatheGeometry(pts.map(p => V2(p[0], p[1])), 96), m);
  const add = (g, ...o) => { o.forEach(x => g.add(x)); return g; };

  function ribs(r, h, y, n, m, w, d) {
    const im = new T.InstancedMesh(new T.BoxGeometry(d || .07, h, w || .055), m, n), o = new T.Object3D();
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; o.position.set(Math.cos(a) * r, y, Math.sin(a) * r); o.rotation.y = -a; o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
    return im;
  }
  function tex(draw, rx, ry) {
    const c = document.createElement('canvas'); c.width = c.height = 256; draw(c.getContext('2d'));
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t;
  }
  const wound = () => tex(g => { g.fillStyle = '#777'; g.fillRect(0, 0, 256, 256); g.lineWidth = 10; for (const s of [1, -1]) for (let i = -8; i < 16; i++) { g.strokeStyle = s > 0 ? '#eee' : '#bbb'; g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + s * 128, 256); g.stroke(); } }, 5, 6);
  const net = () => tex(g => { g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#fff'; g.lineWidth = 5; for (let i = -8; i < 16; i++) for (const s of [1, -1]) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + s * 128, 256); g.stroke(); } }, 6, 9);

  function cap(color, r) {
    r = r || 1; const g = new T.Group(), m = mat(color), dark = mat('#0b1a2b', { roughness: .7, clearcoat: 0, side: T.DoubleSide });
    add(g, lathe([[0, .92], [r * .62, .92], [r * .7, .86], [r * .74, .62], [r * .98, .56], [r * 1.05, .48], [r * 1.05, -.12], [r * .98, -.16], [r * .9, -.16], [r * .9, .3], [0, .3]].reverse(), m));
    add(g, ribs(r * 1.05, .5, .19, 40, m));
    for (const s of [-1, 1]) {
      const b = cyl(.33, .62, m, .33, 8); b.rotation.z = Math.PI / 2; g.add(at(b, s * (r * .8 + .2), .62));
      const c = cyl(.4, .16, m); c.rotation.z = Math.PI / 2; g.add(at(c, s * (r * .8 + .5), .62));
      const h = cyl(.24, .02, dark); h.rotation.z = Math.PI / 2; g.add(at(h, s * (r * .8 + .585), .62));
    }
    add(g, at(cyl(.15, .1, mat('#d8322a')), 0, .96), at(mesh(new T.TorusGeometry(.19, .035, 16, 48).rotateX(Math.PI / 2), m), 0, .93));
    return g;
  }
  function cartridge(kind, len, r) {
    r = r || .5; const g = new T.Group();
    const end = mat(kind === 'karbon' ? '#f4f6f8' : kind === 'pileli' ? '#0d7c8c' : '#e8694a');
    if (kind === 'pileli') {
      const s = new T.Shape(), n = 44; for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, q = i % 2 ? r * .76 : r * .97; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
      const e = new T.ExtrudeGeometry(s, { depth: len - .2, bevelEnabled: false }); e.rotateX(-Math.PI / 2); e.translate(0, -len / 2 + .1, 0);
      g.add(mesh(e, mat('#fbfcfd', { roughness: .8, clearcoat: 0, flatShading: true })));
    } else {
      const k = kind === 'karbon';
      g.add(cyl(r * .96, len - .16, mat(k ? '#fff' : '#fcfdfd', { roughness: .9, clearcoat: 0, map: k ? tex(q => { q.fillStyle = '#23272c'; q.fillRect(0, 0, 256, 256); q.strokeStyle = '#e8ecef'; q.lineWidth = 5; for (let i = -8; i < 16; i++) for (const s of [1, -1]) { q.beginPath(); q.moveTo(i * 32, 0); q.lineTo(i * 32 + s * 128, 256); q.stroke(); } }, 5, 8) : null, bumpMap: k ? net() : wound(), bumpScale: k ? .02 : .045 })));
    }
    for (const s of [-1, 1]) add(g, at(cyl(r, .13, end), 0, s * (len / 2 - .05)), at(mesh(new T.TorusGeometry(r * .5, .05, 16, 48).rotateX(Math.PI / 2), mat('#1a1f25', { roughness: .8 })), 0, s * (len / 2 + .02)));
    return g;
  }
  function bowl(kind, len, r, liquid) {
    r = r || 1; const g = new T.Group(), clear = kind === 'seffaf';
    const m = clear ? null : mat(kind);
    const prof = [...Array.from({ length: 15 }, (_, i) => { const a = i / 14 * Math.PI / 2; return [r * .36 * (i ? 1 : 0) + r * .36 * Math.sin(a), -len + .5 * (1 - Math.cos(a))]; }), [r * .8, -.5], [r * .82, -.34], [r * .94, -.28], [r * .97, -.2], [r * .97, 0]];
    if (clear) {
      for (const side of [T.BackSide, T.FrontSide]) {
        const x = lathe(prof, new T.MeshPhysicalMaterial({ color: 0xeaf6ff, transparent: true, opacity: side === T.BackSide ? .16 : .2, roughness: .04, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 2.4, side, depthWrite: false }));
        x.renderOrder = side === T.BackSide ? 1 : 4; g.add(x);
      }
      const rim = lathe(prof, new T.ShaderMaterial({ transparent: true, depthWrite: false,
        vertexShader: 'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
        fragmentShader: 'varying vec3 n,v;void main(){vec3 N=normalize(n);float f=pow(1.-abs(dot(N,normalize(v))),2.4);vec3 h=normalize(normalize(v)+normalize(vec3(-.55,.65,.6)));float s=smoothstep(.965,.985,dot(N,h))*.75;gl_FragColor=vec4(mix(vec3(.62,.8,.93),vec3(1.),f*.6+s),clamp(f*.85+s,0.,.92));}' })); rim.renderOrder = 6; g.add(rim);
      const edge = new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .2, roughness: .1, clearcoat: 1, depthWrite: false });
      const rl = len - 1.35, rr = new T.InstancedMesh(new T.BoxGeometry(.035, rl, .028), edge, 14), ro = new T.Object3D(), th = Math.atan(r * .08 / (len - .95));
      for (let i = 0; i < 14; i++) { const q = i / 14 * Math.PI * 2; ro.position.set(Math.cos(q) * r * .752, -.62 - rl / 2, Math.sin(q) * r * .752); ro.rotation.set(0, -q, -th); ro.updateMatrix(); rr.setMatrixAt(i, ro.matrix); }
      rr.renderOrder = 5; g.add(rr);
      for (const y of [-.3, -.02]) { const t = at(mesh(new T.TorusGeometry(r * .93, .03, 12, 96).rotateX(Math.PI / 2), edge), 0, y); t.renderOrder = 5; g.add(t); }
      if (liquid) { const w = lathe(prof.slice(0, 16).map(p => [p[0] * .93, p[1] + .05]).concat([[r * .74, -.55], [0, -.55]]), new T.MeshPhysicalMaterial({ color: new T.Color(liquid).convertSRGBToLinear(), transparent: true, opacity: .42, roughness: .05, depthWrite: false })); w.renderOrder = 3; g.add(w); }
    } else { add(g, lathe(prof, m), ribs(r * .77, len - 1.15, -len / 2 - .05, 16, m, .05, .07)); }
    return g;
  }
  function housing(o) {
    o = Object.assign({ cap: '#0d7c8c', bowl: 'seffaf', cart: 'pp', len: 3.3, r: 1 }, o);
    const g = new T.Group(), p = {
      cap: cap(o.cap, o.r),
      oring: mesh(new T.TorusGeometry(o.r * .9, .055, 20, 96).rotateX(Math.PI / 2), mat(o.ring || '#14181d', { roughness: .6 })),
      cart: cartridge(o.cart, o.len - .55, o.r * .5), bowl: bowl(o.bowl, o.len, o.r, o.liquid)
    };
    if (!o.cap3) p.cart.visible = o.bowl === 'seffaf' || !!o.live;
    add(g, p.cap, p.oring, p.cart, p.bowl);
    g.userData.explode = t => {           // 0 kapalı, 1 tamamen ayrık
      p.cap.position.y = t * 2.35; p.oring.position.y = -.02 + t * 1.5;
      p.cart.position.y = -o.len / 2 + .02 + t * (o.len * .5 - .75); p.bowl.position.y = -t * (o.len * .92);
    };
    g.userData.parts = p; g.userData.explode(0); return g;
  }
  const steel = (c, r) => mat(c || '#c9d0d6', { metalness: 1, roughness: r || .28, clearcoat: 0 });
  function plate(n, w) { return at(mesh(new T.BoxGeometry(w, 1.5, .12), steel('#e3e8ec', .35)), 0, 1.0, -.95); }

  const P = {
    'filtre-kabi-10-seffaf': () => housing({ liquid: '#5fd6de' }),
    'filtre-kabi-10-mat': () => housing({ cap: '#f3f6f8', bowl: '#f3f6f8' }),
    'filtre-kabi-20-seffaf': () => housing({ len: 5.6, liquid: '#5fd6de' }),
    'filtre-kabi-10-jumbo': () => housing({ r: 1.5, len: 3.7, cap: '#15181c', bowl: '#0d7c8c' }),
    'sicak-su-filtre-kabi': () => housing({ cap: '#b3261e', bowl: '#b3261e' }),
    'yakit-filtre-kabi': () => housing({ cap: '#15181c', liquid: '#f0a92b', cart: 'pileli' }),
    'uclu-set': () => { const g = new T.Group();['pp', 'karbon', 'pileli'].forEach((c, i) => { const h = housing({ cart: c, liquid: '#5fd6de' }); h.position.x = (i - 1) * 2.75; g.add(h); }); g.add(plate(3, 8.3)); return g; },
    'pp-kartus': () => cartridge('pp', 4.4, .95), 'karbon-kartus': () => cartridge('karbon', 4.4, .95), 'pileli-kartus': () => cartridge('pileli', 4.4, .95),
    'flator': () => {
      const g = new T.Group(), b = mat('#0d7c8c'), s = new T.Shape(), w = 1.15, h = 1.7, r = .55;
      s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w * .8, h - r); s.quadraticCurveTo(w * .75, h, w * .3, h); s.lineTo(-w * .3, h); s.quadraticCurveTo(-w * .75, h, -w * .8, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h);
      const e = new T.ExtrudeGeometry(s, { depth: .75, bevelEnabled: true, bevelSize: .16, bevelThickness: .16, bevelSegments: 8, curveSegments: 24 }); e.translate(0, 0, -.375);
      const cable = new T.CatmullRomCurve3([[0, 1.9, 0], [0, 2.7, 0], [.7, 3.5, .1], [1.9, 3.3, .2], [2.2, 2.1, .2], [1.95, .4, .1], [2.2, -1.2, 0], [2.0, -2.0, 0]].map(p => new T.Vector3(...p)));
      add(g, mesh(e, b), at(cyl(.3, .5, mat('#15181c')), 0, 1.95), mesh(new T.TubeGeometry(cable, 120, .1, 16), mat('#15181c', { roughness: .6 })));
      const ring = mesh(new T.TorusGeometry(.52, .05, 16, 64), mat('#09606d')); g.add(at(ring, 0, -.35, .55)); return g;
    },
    'tezgah-alti-cihaz': () => {
      const g = new T.Group();['pp', 'karbon', 'pp'].forEach((c, i) => { const h = housing({ cap: '#f3f6f8', bowl: i ? '#f3f6f8' : 'seffaf', cart: c, liquid: '#5fd6de' }); h.position.x = (i - 1) * 2.7; g.add(h); });
      const w = mat('#f7f9fa'); for (let i = 0; i < 3; i++) { const t = new T.Group(); add(t, cyl(.46, 5.4 - i * .4, w), at(cyl(.5, .3, mat('#0d7c8c')), 0, 2.6 - i * .2), at(cyl(.5, .3, mat('#0d7c8c')), 0, -2.6 + i * .2)); t.rotation.z = Math.PI / 2; g.add(at(t, 0, 2.15 + i * 1.08, -.45)); }
      g.add(at(mesh(new T.BoxGeometry(8.2, 4.4, .12), steel('#dfe5e9', .4)), 0, 2.5, -1.05)); return g;
    },
    'kalip': () => {
      const g = new T.Group(), a = steel('#eef1f3', .34), b = steel('#c3cad0', .4), cu = steel('#d9dee3', .15);
      const half = s => { const q = new T.Group(); add(q, at(mesh(new T.BoxGeometry(.5, 4.6, 4.6), b), s * 1.05, 0), at(mesh(new T.BoxGeometry(1.5, 4, 4.2), a), 0, 0)); for (const y of [-1.55, 1.55]) for (const z of [-1.65, 1.65]) { const k = cyl(s < 0 ? .2 : .27, s < 0 ? 2.7 : .06, cu); k.rotation.z = Math.PI / 2; q.add(at(k, s < 0 ? 1.5 : -.76, y, z)); } return q; };
      const L = half(-1), R = half(1); L.position.x = -2.5; R.position.x = 2.5;
      const core = cyl(.82, 1.2, cu, .92); core.rotation.z = -Math.PI / 2; L.add(at(core, 1.2, 0));
      const cav = cyl(1.08, .05, mat('#1c242c', { metalness: .8, roughness: .5 })); cav.rotation.z = Math.PI / 2; R.add(at(cav, -.76, 0));
      const part = cap('#e8694a', .95); part.rotation.z = -Math.PI / 2; add(g, L, R, at(part, .15, 0)); return g;
    },
    'kapak-mercan': () => cap('#e8694a', 1), 'kapak-turkuaz': () => cap('#0d7c8c', 1), 'kapak-beyaz': () => cap('#f3f6f8', 1), 'kapak-siyah': () => cap('#15181c', 1),
    'enjeksiyon': () => { const g = new T.Group(), c = ['#0d7c8c', '#f3f6f8', '#e8694a', '#15181c', '#f3f6f8', '#0d7c8c', '#e8694a', '#0d7c8c', '#f3f6f8']; c.forEach((k, i) => { const x = cap(k, 1); x.rotation.y = .5 * ((i * 7) % 5); g.add(at(x, (i % 3 - 1) * 3.3, 0, (Math.floor(i / 3) - 1) * 2.9)); }); return g; }
  };

  function env(renderer) {
    const s = new T.Scene(), box = (w, h, x, y, z, i, c) => { const m = mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c || '#fff').multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    s.background = new T.Color(.34, .4, .47);
    box(5, 12, -9, 3, 5, 5); box(3, 12, 10, 2, 3, 3.4); box(14, 6, 0, 11, 2, 3.6); box(20, 8, 0, -10, 0, .5, '#7fd4dc'); box(3, 9, 4, 1, -10, 3);
    const p = new T.PMREMGenerator(renderer), t = p.fromScene(s, .02).texture; p.dispose(); return t;
  }
  function stage(canvas, alphaBuf) {
    const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!alphaBuf });
    r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = .98;
    const s = new T.Scene(); s.environment = env(r);
    const k = new T.DirectionalLight(0xffffff, 1.1); k.position.set(-5, 8, 7); s.add(k);
    return { r, s, cam: new T.PerspectiveCamera(22, 1, .1, 200) };
  }
  window.Models = { P, housing, stage };
})();
