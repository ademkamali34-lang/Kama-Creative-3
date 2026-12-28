// Ana sayfadaki canlı filtre kabı. Yalnızca bir şey değiştiğinde çizer.
function Hero(canvas, onDraw) {
  const { r, s, cam } = Models.stage(canvas, !!window.HERO_CAPTURE), T = THREE;
  const h = Models.housing({ cap: '#f4f7f9', cart: 'pp', live: true, ring: '#e8694a' }), tilt = new T.Group(), spin = new T.Group();
  h.position.y = 1.5; spin.add(h); tilt.add(spin); s.add(tilt);
  const st = { t: 1, goal: 1, a: .55, wide: true, spin: false }; let raf = 0;
  const anchors = { kapak: [0, 1.95 + 1.5, 0], conta: [0, 1.48 + 1.5, 0], kartus: [0, .8, 0], hazne: [0, -3.2, 0] };
  function draw() {
    raf = 0; const d = st.goal - st.t; st.t = Math.abs(d) < .004 ? st.goal : st.t + d * .09;
    if (st.spin) st.a += .0045; h.userData.explode(st.t); h.position.y = 1.5 * st.t + 1.2 * (1 - st.t); spin.rotation.y = st.a;
    r.render(s, cam);
    if (onDraw) onDraw(st, n => { const v = new T.Vector3(...anchors[n]); tilt.localToWorld(v).project(cam); return [(v.x + 1) / 2, (1 - v.y) / 2]; });
    if (st.spin || st.t !== st.goal) ask();
  }
  function ask() { if (!raf) raf = requestAnimationFrame(draw); }
  function size(w, hh) {
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); r.setSize(w, hh, false);
    st.wide = w / hh > 1.35; tilt.rotation.set(st.wide ? .12 : .16, st.wide ? -.16 : 0, st.wide ? Math.PI / 2 - .05 : .1);
    cam.aspect = w / hh; const L = st.wide ? 10.4 : 4.2, H = st.wide ? 3.7 : 11.6, k = Math.tan(11 * Math.PI / 180);
    cam.position.set(0, 0, Math.max(H / 2 / k, L / 2 / k / cam.aspect) + 1.4); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); tilt.updateMatrixWorld(true); draw();
  }
  return { st, ask, size };
}
