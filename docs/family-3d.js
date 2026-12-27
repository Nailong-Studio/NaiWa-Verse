/* 奶蛙本尊 · 3D 档案展位：PBR 贴图 + 环境反射 + 弹簧拖拽 + 大笑脉冲 + 轨道微粒物理 */
import * as THREE from './vendor/three.module.min.js';

export function mountNaiwa3D(canvas, wrap) {
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fallback = wrap ? wrap.querySelector('.n3d-fallback') : null;
  function fail() { if (fallback) fallback.hidden = false; if (canvas) canvas.style.display = 'none'; }
  if (reduce) { fail(); return null; }
  if (fallback) fallback.style.display = 'none';
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  } catch (e) { fail(); return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0.25, 6.9);
  camera.lookAt(0, 0.02, 0);

  const loader = new THREE.TextureLoader();
  const texBase = 'family/tex/';
  function loadTex(file, srgb = false) {
    const t = loader.load(texBase + file);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  const skinMap = loadTex('skin_albedo.webp', true);
  const skinNormal = loadTex('skin_normal.webp');
  const skinRough = loadTex('skin_rough.webp');
  const bellyMap = loadTex('belly_albedo.webp', true);
  const bellyNormal = loadTex('belly_normal.webp');
  const bellyRough = loadTex('belly_rough.webp');
  const eyeMap = loadTex('eye.webp', true);
  const skyMap = loadTex('nebula_sky.webp', true);
  skyMap.mapping = THREE.EquirectangularReflectionMapping;
  skyMap.wrapS = THREE.RepeatWrapping;

  // 环境穹顶 + PMREM 反射
  scene.background = skyMap;
  scene.backgroundIntensity = 0.62;
  let envTex = null;
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    envTex = pmrem.fromEquirectangular(skyMap).texture;
    scene.environment = envTex;
    pmrem.dispose();
  } catch (e) { /* 环境失败不影响主模型 */ }

  // 灯光
  scene.add(new THREE.HemisphereLight(0xffe4b8, 0x1a1420, 0.55));
  const key = new THREE.DirectionalLight(0xffe2ae, 2.4); key.position.set(3.6, 4.8, 5.2); scene.add(key);
  const fill = new THREE.DirectionalLight(0xff7f9d, 1.15); fill.position.set(-4.4, 0.8, 2.4); scene.add(fill);
  const rim = new THREE.DirectionalLight(0x7fb2ff, 1.7); rim.position.set(0.6, 3.2, -4.4); scene.add(rim);

  const root = new THREE.Group(); scene.add(root);
  const model = new THREE.Group(); root.add(model);
  const skinMat = new THREE.MeshPhysicalMaterial({
    map: skinMap, normalMap: skinNormal, roughnessMap: skinRough, roughness: 0.96, metalness: 0.0,
    normalScale: new THREE.Vector2(0.6, 0.6), clearcoat: 0.08, clearcoatRoughness: 0.55,
    sheen: 0.55, sheenColor: new THREE.Color(0xffe7a6), sheenRoughness: 0.6,
    envMapIntensity: 0.5
  });
  const bellyMat = new THREE.MeshPhysicalMaterial({
    map: bellyMap, normalMap: bellyNormal, roughnessMap: bellyRough, roughness: 0.92,
    normalScale: new THREE.Vector2(0.45, 0.45), clearcoat: 0.04, clearcoatRoughness: 0.6,
    sheen: 0.35, sheenColor: new THREE.Color(0xfff4dc), sheenRoughness: 0.6, envMapIntensity: 0.45
  });
  const handMat = new THREE.MeshStandardMaterial({ color: 0x8a7d4d, roughness: 0.82, metalness: 0.02, envMapIntensity: 0.35 });
  const footMat = new THREE.MeshStandardMaterial({ color: 0x7d7045, roughness: 0.86, metalness: 0.02, envMapIntensity: 0.3 });

  // 身体：梨形车削
  const pts = [
    [0.02, -1.28], [0.52, -1.27], [0.82, -1.13], [0.95, -0.86], [1.0, -0.42], [1.01, -0.02],
    [0.96, 0.34], [0.84, 0.66], [0.66, 0.94], [0.46, 1.20], [0.26, 1.40], [0.04, 1.48]
  ].map(p => new THREE.Vector2(p[0], p[1]));
  const bodyGeo = new THREE.LatheGeometry(pts, 72);
  const body = new THREE.Mesh(bodyGeo, skinMat); body.rotation.y = Math.PI; model.add(body);
  // 肚皮贴片
  const belly = new THREE.Mesh(new THREE.SphereGeometry(1, 56, 36), bellyMat);
  belly.scale.set(0.74, 0.88, 0.14); belly.position.set(0, -0.28, 0.905); model.add(belly);
  // 眼睛
  const eyeGroup = new THREE.Group(); model.add(eyeGroup);
  const eyeMat = new THREE.MeshPhysicalMaterial({ map: eyeMap, roughness: 0.16, metalness: 0.0, clearcoat: 1.0, clearcoatRoughness: 0.08, envMapIntensity: 0.9 });
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.CircleGeometry(0.235, 40), eyeMat);
    eye.position.set(s * 0.285, 1.005, 0.565); eye.rotation.y = s * 0.18; eye.rotation.x = -0.05;
    eyeGroup.add(eye);
    const lid = new THREE.Mesh(new THREE.TorusGeometry(0.236, 0.018, 8, 40), skinMat);
    lid.position.copy(eye.position); lid.rotation.copy(eye.rotation); eyeGroup.add(lid);
  }
  // 手臂 + 手
  for (const s of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.56, 12, 24), skinMat);
    arm.position.set(s * 0.78, 0.16, 0.18); arm.rotation.z = s * 0.72; arm.rotation.x = -0.28; model.add(arm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.175, 24, 18), handMat);
    hand.scale.set(1.0, 1.12, 0.72); hand.position.set(s * 0.59, -0.22, 0.76); hand.rotation.z = s * 0.18; model.add(hand);
    for (let k = -1; k <= 1; k++) {
      const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.12, 6, 12), handMat);
      finger.position.set(s * 0.59 + k * 0.07, -0.29, 0.86); finger.rotation.x = -0.35; finger.rotation.z = k * 0.18; model.add(finger);
    }
  }
  // 脚
  for (const s of [-1, 1]) {
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.30, 24, 18), footMat);
    foot.scale.set(1.12, 0.52, 1.55); foot.position.set(s * 0.42, -1.24, 0.22); foot.rotation.y = s * 0.18; model.add(foot);
  }
  // 顶光小天线？不加；加一点头部高光由材质完成

  // 轨道环 + 星尘
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd9b45b, metalness: 0.92, roughness: 0.24, envMapIntensity: 1.4 });
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.012, 10, 128), goldMat);
  ringA.rotation.x = Math.PI * 0.42; ringA.rotation.z = 0.18; root.add(ringA);
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.008, 8, 128), goldMat.clone());
  ringB.rotation.x = Math.PI * 0.57; ringB.rotation.z = -0.35; root.add(ringB);
  const ringC = new THREE.Mesh(new THREE.TorusGeometry(2.46, 0.006, 8, 128), new THREE.MeshBasicMaterial({ color: 0x8ca8d6, transparent: true, opacity: 0.28 }));
  ringC.rotation.x = Math.PI * 0.5; root.add(ringC);
  // 微粒
  const dustGeo = new THREE.BufferGeometry();
  const dustN = 110, dust = [];
  for (let i = 0; i < dustN; i++) dust.push({ r: 1.55 + Math.random() * 1.45, a: Math.random() * Math.PI * 2, y: (Math.random() - 0.5) * 2.6, s: 0.55 + Math.random() * 1.2, sp: 0.10 + Math.random() * 0.25, ph: Math.random() * 6.28 });
  const dustPos = new Float32Array(dustN * 3);
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({ color: 0xf2d48a, size: 0.045, transparent: true, opacity: 0.8, sizeAttenuation: true, depthWrite: false });
  const dustPoints = new THREE.Points(dustGeo, dustMat); root.add(dustPoints);

  // 交互物理：拖拽旋转 + 惯性 + 弹簧回正 + 点击大笑
  const st = { dragging: false, lastX: 0, lastY: 0, rotY: 0, rotX: 0, vY: 0, vX: 0, tx: 0, ty: 0, laugh: -1, blink: 0, nextBlink: 3.8, lastT: 0, raf: 0, visible: true, w: 1, h: 1 };
  const tmpV = new THREE.Vector3();
  function resize() {
    if (!wrap) return;
    const r = wrap.getBoundingClientRect(); const w = Math.max(240, r.width), h = Math.max(240, r.height || 520);
    st.w = w; st.h = h; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize); if (wrap) ro.observe(wrap); resize();

  function onDown(e) {
    st.dragging = true; wrap.classList.add('dragging');
    st.lastX = e.clientX; st.lastY = e.clientY; st.vY = 0; st.vX = 0;
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
  }
  function onMove(e) {
    const r = wrap.getBoundingClientRect();
    st.tx = ((e.clientX - r.left) / r.width - 0.5) * 0.22;
    st.ty = ((e.clientY - r.top) / r.height - 0.5) * 0.16;
    if (!st.dragging) return;
    const dx = e.clientX - st.lastX, dy = e.clientY - st.lastY;
    st.lastX = e.clientX; st.lastY = e.clientY;
    st.vY += dx * 0.008; st.vX += dy * 0.006;
  }
  function onUp() { st.dragging = false; wrap.classList.remove('dragging'); }
  function onClick() { if (!st.dragging) st.laugh = 0; }
  canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp);
  canvas.addEventListener('click', onClick);
  canvas.addEventListener('pointerleave', () => { st.tx = 0; st.ty = 0; });

  function simulate(dt, t) {
    // 弹簧 + 惯性阻尼
    const spring = 1.4, damp = 2.2;
    st.vY += (-st.rotY * spring - st.vY * damp) * dt;
    st.vX += (-st.rotX * spring - st.vX * damp) * dt;
    // 拖拽直接改变目标
    if (st.dragging) { st.rotY += st.vY * dt * 7.5; st.rotX += st.vX * dt * 6.0; st.vY *= 0.86; st.vX *= 0.86; }
    else { st.rotY += st.vY * dt; st.rotX += st.vX * dt; }
    st.rotY = Math.max(-0.8, Math.min(0.8, st.rotY));
    st.rotX = Math.max(-0.42, Math.min(0.42, st.rotX));
    model.rotation.y = st.rotY + Math.sin(t * 0.22) * 0.10;
    model.rotation.x = st.rotX * 0.8 + st.ty;
    model.position.x = st.tx * 0.25;
    // 漂浮 + 呼吸
    const float = Math.sin(t * 1.35) * 0.055;
    let sy = 1 + Math.sin(t * 1.9) * 0.012, sx = 1 - Math.sin(t * 1.9) * 0.006, py = float;
    if (st.laugh >= 0) {
      st.laugh += dt;
      const p = Math.min(1, st.laugh / 0.95);
      const pulse = Math.sin(p * Math.PI);
      sy += pulse * 0.095; sx -= pulse * 0.035; py += Math.abs(Math.sin(p * Math.PI * 3)) * 0.12 * (1 - p);
      if (p >= 1) st.laugh = -1;
    }
    model.position.y = py; model.scale.set(sx, sy, sx);
    // 眨眼
    st.nextBlink -= dt;
    if (st.nextBlink <= 0) { st.blink = 0.14; st.nextBlink = 3.2 + Math.random() * 2.8; }
    let eyeScale = 1;
    if (st.blink > 0) { st.blink -= dt; const p = Math.max(0, st.blink / 0.14); eyeScale = 0.14 + 0.86 * Math.abs(Math.cos(p * Math.PI)); }
    eyeGroup.scale.y = eyeScale;
    // 环绕物理
    ringA.rotation.z += dt * 0.16; ringB.rotation.z -= dt * 0.11; ringC.rotation.z += dt * 0.045;
    ringA.rotation.x = Math.PI * 0.42 + Math.sin(t * 0.32) * 0.08;
    ringB.rotation.x = Math.PI * 0.57 + Math.cos(t * 0.27) * 0.09;
    for (let i = 0; i < dustN; i++) {
      const d = dust[i]; d.a += dt * d.sp; // 圆周运动
      const wob = Math.sin(t * 0.8 + d.ph) * 0.10;
      dustPos[i * 3] = Math.cos(d.a) * (d.r + wob);
      dustPos[i * 3 + 1] = d.y + Math.sin(t * 0.6 + d.ph) * 0.12;
      dustPos[i * 3 + 2] = Math.sin(d.a) * (d.r * 0.72);
    }
    dustGeo.attributes.position.needsUpdate = true;
    dustMat.opacity = 0.62 + Math.sin(t * 1.3) * 0.12;
    scene.backgroundRotation = (scene.backgroundRotation || 0) + 0.0;
    skyMap.offset.x = (skyMap.offset.x + dt * 0.0035) % 1;
  }
  function frame(now) {
    if (!st.visible) { st.raf = 0; return; }
    if (document.hidden) { st.raf = 0; return; }
    const t = now / 1000; const dt = Math.min(0.04, st.lastT ? t - st.lastT : 0.016); st.lastT = t;
    simulate(dt, t);
    renderer.render(scene, camera);
    st.raf = requestAnimationFrame(frame);
  }
  function start() { if (!st.raf) { st.lastT = 0; st.raf = requestAnimationFrame(frame); } }
  function stop() { if (st.raf) { cancelAnimationFrame(st.raf); st.raf = 0; } }

  const io = new IntersectionObserver(entries => {
    for (const e of entries) { st.visible = e.isIntersecting; if (st.visible) start(); else stop(); }
  }, { threshold: 0.05 });
  if (wrap) io.observe(wrap);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else if (st.visible) start(); });
  // 首帧
  resize(); simulate(0.016, 0.4); renderer.render(scene, camera); start();
  return { st, renderer, scene, camera };
}
