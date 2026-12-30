/* 奶蛙宇宙 · 3D 全星图（Three.js r188 + OrbitControls，MIT）
   13 个星座组成一座可旋转、可缩放、可点击的 3D 星系；WebGL 不可用时保留原 2D SVG 星图。 */
import * as THREE from 'three';
import { OrbitControls } from './vendor/three/OrbitControls.js';

const host = document.getElementById('skymap3d');
const labelLayer = document.getElementById('sky3dLabels');
const ui = document.getElementById('sky3dUi');
if (host && labelLayer) {
  let started = false;
  const begin = (cats) => {
    if (started || !Array.isArray(cats) || cats.length === 0) return;
    started = true;
    init(cats);
  };
  if (window.__atlasCategories) begin(window.__atlasCategories);
  window.addEventListener('atlas:ready', e => begin(e.detail));
}

function webglAvailable() {
  try {
    if (!window.WebGLRenderingContext) return false;
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl'));
  } catch (e) { return false; }
}

function init(cats) {
  if (!webglAvailable()) return; // keep 2D SVG fallback, no console noise
  // 低配 / 触屏 / 窄屏走轻量档：降 DPR、少背景星、关抗锯齿（对照 folio-2025 Quality 分级思路）
  const lite = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches)
    || window.innerWidth <= 820
    || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: !lite, alpha: true, powerPreference: 'high-performance' });
  } catch (err) {
    return;
  }
  if (!renderer || !renderer.getContext()) return;

  const motion = () => !(window.NV && window.NV.motion === false);
  const size = () => ({ w: Math.max(300, host.clientWidth || 900), h: Math.max(300, host.clientHeight || 560) });
  let { w, h } = size();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 2));
  renderer.setSize(w, h, false);
  renderer.setClearColor(0x000000, 0);
  host.appendChild(renderer.domElement);
  document.documentElement.classList.add('has-sky3d');
  document.body.classList.add('has-sky3d');

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 160);
  const HOME = new THREE.Vector3(0.3, 3.4, 14.2);
  camera.position.copy(HOME);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.rotateSpeed = 0.58;
  controls.zoomSpeed = 0.85;
  controls.panSpeed = 0.6;
  controls.enablePan = true;
  controls.minDistance = 5.5;
  controls.maxDistance = 28;
  controls.minPolarAngle = 0.42;
  controls.maxPolarAngle = 2.12;
  controls.autoRotateSpeed = 0.42;
  controls.target.set(0, 0, 0);
  controls.update();

  // ---------- 背景星海 & 星云 ----------
  const bgGeo = new THREE.BufferGeometry();
  const bgCount = lite ? 700 : 1500;
  const bgPos = new Float32Array(bgCount * 3);
  for (let i = 0; i < bgCount; i++) {
    const r = 14 + Math.random() * 25;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    bgPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    bgPos[i * 3 + 1] = r * Math.cos(ph) * 0.7;
    bgPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
  }
  bgGeo.setAttribute('position', new THREE.BufferAttribute(bgPos, 3));
  const starTex = makeGlowTexture();
  const bgMat = new THREE.PointsMaterial({ map: starTex, color: 0xd9c7a0, size: 0.24, sizeAttenuation: true, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending });
  scene.add(new THREE.Points(bgGeo, bgMat));

  addNebula(scene, -5.4, 1.2, -4.2, 9.5, 0x3b5790, 0.2);
  addNebula(scene, 5.8, -1.0, -3.2, 8.5, 0x8a6028, 0.18);
  if (!lite) addNebula(scene, 1.2, 0.2, 1.4, 6.4, 0x7c2d25, 0.11);

  // ---------- 13 星座 ----------
  const palette = [0xd9b45b, 0x6f9ade, 0xd97757, 0x7fc8a9];
  const zones = [];
  const hitMeshes = [];
  const labelEls = new Map();
  const hitGeo = new THREE.SphereGeometry(0.9, 16, 12);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  let activeId = window.__atlasStateZone || null;
  let hoverId = null;
  let autoWanted = motion();
  let pointerInside = false, userStopped = false;
  const syncAuto = () => { controls.autoRotate = autoWanted && motion() && !pointerInside && !userStopped; };

  cats.forEach((c, i) => {
    const angle = i * 2.399963 + 0.25;
    const radius = 1.25 + Math.pow(i, 0.66) * 0.95;
    const center = new THREE.Vector3(
      Math.cos(angle) * radius * 1.35,
      Math.sin(i * 1.73) * 0.55 + (i === 0 ? 0.4 : 0),
      Math.sin(angle) * radius * 1.05
    );
    const color = palette[i % palette.length];
    const group = new THREE.Group();
    group.position.copy(center);
    scene.add(group);

    const rnd = seeded(4821 + i * 97);
    const n = Math.max(4, Math.min(10, 3 + Math.round(Math.log10(c.count + 1) * 2.2)));
    const pts = [];
    for (let k = 0; k < n; k++) {
      const a = rnd() * Math.PI * 2;
      const rr = 0.2 + Math.sqrt(rnd()) * 0.68;
      pts.push(new THREE.Vector3(Math.cos(a) * rr, Math.sin(a) * rr * 0.58, (rnd() - 0.5) * 0.34));
    }
    pts.sort((a, b) => Math.atan2(a.y, a.x) - Math.atan2(b.y, b.x));

    const linePos = [];
    for (let k = 0; k < pts.length; k++) {
      const a = pts[k], b = pts[(k + 1) % pts.length];
      linePos.push(a.x, a.y, a.z, b.x, b.y, b.z);
    }
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePos, 3));
    const lineMat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.36, depthWrite: false, blending: THREE.AdditiveBlending });
    group.add(new THREE.LineSegments(lineGeo, lineMat));

    const pGeo = new THREE.BufferGeometry();
    const pPos = [];
    const pCol = [];
    const col = new THREE.Color(color);
    pts.forEach((p, k) => {
      pPos.push(p.x, p.y, p.z);
      pCol.push(col.r, col.g, col.b);
      if (k === 0) { pPos.push(p.x + 0.1, p.y + 0.06, p.z); pCol.push(1, 0.92, 0.72); }
    });
    pGeo.setAttribute('position', new THREE.Float32BufferAttribute(pPos, 3));
    pGeo.setAttribute('color', new THREE.Float32BufferAttribute(pCol, 3));
    const pMat = new THREE.PointsMaterial({ map: starTex, vertexColors: true, size: 0.38, sizeAttenuation: true, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending });
    group.add(new THREE.Points(pGeo, pMat));

    const glowMat = new THREE.SpriteMaterial({ map: starTex, color, transparent: true, opacity: 0.42, depthWrite: false, blending: THREE.AdditiveBlending });
    const glow = new THREE.Sprite(glowMat);
    glow.scale.setScalar(1.25 + Math.min(1.4, Math.log10(c.count + 1) * 0.55));
    group.add(glow);

    const hit = new THREE.Mesh(hitGeo, hitMat);
    hit.userData.zone = c.id;
    group.add(hit);
    hitMeshes.push(hit);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sky3d-label';
    btn.dataset.zone = c.id;
    btn.innerHTML = `<b>${escapeHtml(c.name)}</b><small>${escapeHtml(String(c.count))} 件</small>`;
    btn.addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); select(c.id); });
    btn.addEventListener('pointerenter', () => { pointerInside = true; syncAuto(); });
    btn.addEventListener('pointerleave', () => { pointerInside = false; syncAuto(); });
    labelLayer.appendChild(btn);
    labelEls.set(c.id, btn);

    zones.push({ id: c.id, name: c.name, count: c.count, center, group, lineMat, pMat, glow, glowMat, color, label: btn });
  });

  function select(id) {
    if (typeof window.__atlasSelectZone === 'function') window.__atlasSelectZone(id);
    else { activeId = id; refreshActive(); }
  }
  function refreshActive() {
    zones.forEach(z => {
      const on = z.id === activeId, hv = z.id === hoverId;
      z.label.classList.toggle('on', on);
      z.label.classList.toggle('hover', hv);
      z.lineMat.opacity = on ? 0.92 : (hv ? 0.7 : 0.34);
      z.pMat.size = on ? 0.5 : (hv ? 0.44 : 0.36);
      z.glowMat.opacity = on ? 0.8 : (hv ? 0.65 : 0.4);
      z.label.style.zIndex = on ? '5' : (hv ? '4' : '2');
    });
  }
  window.addEventListener('atlas:zone', e => { activeId = e.detail; refreshActive(); });

  // ---------- 指针拾取 / 点击 ----------
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const glCanvas = renderer.domElement;
  const wrap = host.closest('.skymap-wrap') || host;
  wrap.addEventListener('pointerenter', () => { pointerInside = true; syncAuto(); });
  wrap.addEventListener('pointerleave', () => { pointerInside = false; syncAuto(); });
  let downX = 0, downY = 0;
  glCanvas.addEventListener('pointerdown', e => { downX = e.clientX; downY = e.clientY; });
  glCanvas.addEventListener('pointermove', e => {
    const r = glCanvas.getBoundingClientRect();
    ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(hitMeshes, false)[0];
    const nextHover = hit ? hit.object.userData.zone : null;
    if (nextHover !== hoverId) { hoverId = nextHover; glCanvas.style.cursor = hit ? 'pointer' : 'grab'; refreshActive(); }
  });
  glCanvas.addEventListener('pointerenter', () => { pointerInside = true; syncAuto(); });
  glCanvas.addEventListener('pointerleave', () => { pointerInside = false; if (hoverId) { hoverId = null; refreshActive(); } syncAuto(); });
  glCanvas.addEventListener('pointerup', e => {
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
    const r = glCanvas.getBoundingClientRect();
    ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(hitMeshes, false)[0];
    if (hit) select(hit.object.userData.zone);
  });
  controls.addEventListener('start', () => { userStopped = true; syncAuto(); });

  // ---------- 控件 ----------
  function moveCamera(factor) {
    const v = camera.position.clone().sub(controls.target).multiplyScalar(factor);
    v.setLength(THREE.MathUtils.clamp(v.length(), controls.minDistance, controls.maxDistance));
    camera.position.copy(controls.target).add(v);
    controls.update();
  }
  function resetView() { controls.target.set(0, 0, 0); camera.position.copy(HOME); controls.update(); }
  if (ui) {
    ui.addEventListener('click', e => {
      const btn = e.target.closest('button[data-sky3d]'); if (!btn) return;
      const act = btn.dataset.sky3d;
      if (act === 'in') moveCamera(0.78);
      else if (act === 'out') moveCamera(1.28);
      else if (act === 'reset') resetView();
      else if (act === 'auto') {
        autoWanted = !autoWanted; userStopped = false; syncAuto();
        btn.setAttribute('aria-pressed', String(autoWanted && motion()));
        btn.classList.toggle('on', autoWanted && motion());
      }
    });
  }
  syncAuto();
  document.querySelectorAll('button[data-sky3d="auto"]').forEach(b => { b.classList.toggle('on', autoWanted && motion()); b.setAttribute('aria-pressed', String(autoWanted && motion())); });
  window.addEventListener('nv:motion', () => {
    userStopped = false; syncAuto();
    const ab = document.querySelector('button[data-sky3d="auto"]');
    if (ab) { ab.classList.toggle('on', autoWanted && motion()); ab.setAttribute('aria-pressed', String(autoWanted && motion())); }
  });
  const hint = document.querySelector('.map-hint');
  if (hint) hint.textContent = '拖拽旋转 · 滚轮缩放 · 点击星区进入';

  const ro = new ResizeObserver(() => {
    const s = size(); w = s.w; h = s.h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  });
  ro.observe(host);

  const proj = new THREE.Vector3();
  const offset = new THREE.Vector3(0, 0.66, 0);
  const t0 = performance.now();
  const placed = [];
  const DY = [0, -38, 38, -76, 76, -114, 114, -152, 152];
  function projectLabels() {
    placed.length = 0;
    const ord = zones.map((z, i) => ({ z, i })).sort((a, b) => {
      const pa = (a.z.id === activeId ? 2 : 0) + (a.z.id === hoverId ? 1 : 0);
      const pb = (b.z.id === activeId ? 2 : 0) + (b.z.id === hoverId ? 1 : 0);
      return pb - pa || a.i - b.i;
    });
    const items = [];
    for (const { z } of ord) {
      if (!z.lw) { z.lw = z.label.offsetWidth || 84; z.lh = z.label.offsetHeight || 36; }
      proj.copy(z.center).add(offset).project(camera);
      const x = (proj.x * 0.5 + 0.5) * w;
      const y = (-proj.y * 0.5 + 0.5) * h;
      const behind = proj.z > 1 || proj.z < -1;
      items.push({ z, x, y, w: z.lw, h: z.lh, visible: !behind && x > -90 && x < w + 90 && y > -50 && y < h + 50 });
    }
    for (const it of items) {
      const z = it.z, lbl = z.label;
      if (!it.visible) { lbl.style.opacity = '0'; lbl.style.pointerEvents = 'none'; continue; }
      let by = it.y, placedOk = false;
      for (const dy of DY) {
        const ny = Math.max(it.h / 2 + 4, Math.min(h - it.h / 2 - 4, it.y + dy));
        const r = [it.x - it.w / 2 - 5, ny - it.h / 2 - 3, it.x + it.w / 2 + 5, ny + it.h / 2 + 3];
        if (!placed.some(p => r[0] < p[2] && r[2] > p[0] && r[1] < p[3] && r[3] > p[1])) { by = ny; placed.push(r); placedOk = true; break; }
      }
      if (!placedOk) placed.push([it.x - it.w / 2, by - it.h / 2, it.x + it.w / 2, by + it.h / 2]);
      lbl.style.opacity = '1';
      lbl.style.pointerEvents = 'auto';
      lbl.style.transform = `translate3d(${it.x.toFixed(1)}px, ${by.toFixed(1)}px, 0) translate(-50%, -50%)`;
    }
  }
  let rafId = 0, onScreen = true;
  function frame(now) {
    rafId = 0;
    if (document.hidden || !onScreen) return;
    const t = (now - t0) / 1000;
    controls.update();
    zones.forEach((z, i) => {
      if (motion()) {
        const base = 1.25 + Math.min(1.4, Math.log10(z.count + 1) * 0.55);
        z.glow.scale.setScalar(base * (1 + Math.sin(t * 1.15 + i * 0.7) * 0.07));
      }
    });
    projectLabels();
    renderer.render(scene, camera);
    rafId = requestAnimationFrame(frame);
  }
  function startLoop() {
    if (!rafId && onScreen && !document.hidden) rafId = requestAnimationFrame(frame);
  }
  // 离屏或切到后台时停止渲染，回来再续上
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      onScreen = !!(entries[0] && entries[0].isIntersecting);
      if (onScreen) startLoop();
    }, { rootMargin: '160px' });
    io.observe(host);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) startLoop(); });
  refreshActive();
  startLoop();
}

function makeGlowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.22, 'rgba(255,246,224,0.95)');
  g.addColorStop(0.5, 'rgba(255,225,170,0.35)');
  g.addColorStop(1, 'rgba(255,225,170,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
function addNebula(scene, x, y, z, scale, color, opacity) {
  const mat = new THREE.SpriteMaterial({ map: makeGlowTexture(), color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending });
  const sp = new THREE.Sprite(mat); sp.position.set(x, y, z); sp.scale.set(scale, scale, 1); scene.add(sp);
}
function seeded(seed) {
  let s = seed % 2147483647; if (s <= 0) s += 2147483646;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
