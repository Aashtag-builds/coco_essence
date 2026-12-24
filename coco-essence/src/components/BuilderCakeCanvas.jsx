import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const SEG = 64, R = 1.3, H = 1.45, B = R + 0.36, TAU = Math.PI * 2;
const BANDS = [0.26, 0.09, 0.26, 0.09, 0.30];

function layerTexture(base, cream) {
  const c = document.createElement('canvas'); c.width = 16; c.height = 128;
  const g = c.getContext('2d'); let y = 0;
  BANDS.forEach((f, i) => { g.fillStyle = i % 2 ? cream : base; g.fillRect(0, y, 16, Math.ceil(f * 128)); y += f * 128; });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function softShadow() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), grad = g.createRadialGradient(64, 64, 8, 64, 64, 64);
  grad.addColorStop(0, 'rgba(0,0,0,0.5)'); grad.addColorStop(0.6, 'rgba(0,0,0,0.22)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
}

function disposeGroup(group) {
  group.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) { if (o.material.map && o.material.userData.ownMap) o.material.map.dispose(); o.material.dispose(); }
  });
}

function buildCake({ baseColor, creamColor, glazeColor, toppings, sliceCount }) {
  const group = new THREE.Group();
  const theta = TAU * (1 - sliceCount / 8);
  if (theta <= 0.001) return group;
  const start = (TAU - theta) / 2;
  const cream = new THREE.MeshStandardMaterial({ color: creamColor, roughness: 0.62 });
  const glaze = new THREE.MeshPhysicalMaterial({ color: glazeColor, roughness: 0.14, clearcoat: 0.95, clearcoatRoughness: 0.12 });
  const add = (geo, mat, pos, rot) => { const m = new THREE.Mesh(geo, mat); m.position.set(...pos); if (rot) m.rotation.set(...rot); m.castShadow = true; m.receiveShadow = true; group.add(m); return m; };

  add(new THREE.CylinderGeometry(R, R, H, SEG, 1, false, start, theta), cream, [0, H / 2, 0]);
  add(new THREE.CylinderGeometry(R + 0.06, R + 0.06, 0.15, SEG, 1, false, start, theta), glaze, [0, H + 0.04, 0]);
  for (let i = 0, n = Math.max(2, Math.round(14 * theta / TAU)); i < n; i++) {
    const a = start + (i + 0.5) / n * theta;
    const len = 0.26 + ((i * 7) % 5) * 0.05;
    add(new THREE.CapsuleGeometry(0.075, len, 5, 12), glaze, [Math.sin(a) * (R + 0.055), H + 0.03 - len / 2, Math.cos(a) * (R + 0.055)]);
  }
  if (sliceCount > 0) {
    const tex = layerTexture(baseColor, creamColor);
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.82, side: THREE.DoubleSide, userData: { ownMap: true } });
    [start, start + theta].forEach((a) => {
      const geo = new THREE.PlaneGeometry(R, H); geo.translate(R / 2, 0, 0);
      add(geo, mat, [0, H / 2, 0], [0, a - Math.PI / 2, 0]);
    });
  }
  const keep = (a) => { const d = ((a - start) % TAU + TAU) % TAU; return d > 0.14 && d < theta - 0.14; };
  const dollopMat = new THREE.MeshStandardMaterial({ color: creamColor, roughness: 0.5 });
  for (let i = 0; i < 6; i++) {
    const a = start + (i + 0.5) / 6 * theta;
    if (theta < 0.6) break;
    add(new THREE.SphereGeometry(0.16, 16, 12), dollopMat, [Math.sin(a) * 0.72, H + 0.17, Math.cos(a) * 0.72]).scale.set(1, 0.85, 1);
  }
  const place = (n, rad, off, make) => { for (let i = 0; i < n; i++) { const a = off + (i / n) * TAU; if (keep(a)) make(a, Math.sin(a) * rad, Math.cos(a) * rad); } };
  if (toppings === 'berries') {
    const m = new THREE.MeshPhysicalMaterial({ color: '#A8122C', roughness: 0.16, clearcoat: 1 });
    place(8, 0.55, 0.3, (a, x, z) => add(new THREE.SphereGeometry(0.115, 16, 12), m, [x, H + 0.2, z]));
    place(5, 0.86, 0.9, (a, x, z) => add(new THREE.SphereGeometry(0.09, 14, 10), m, [x, H + 0.17, z]));
  } else if (toppings === 'gold') {
    const m = new THREE.MeshStandardMaterial({ color: '#E8C069', metalness: 1, roughness: 0.24 });
    place(10, 0.74, 0.2, (a, x, z) => add(new THREE.BoxGeometry(0.09, 0.025, 0.14), m, [x, H + 0.16, z], [0, a * 2, 0.3]));
  } else if (toppings === 'pistachios') {
    const m = new THREE.MeshStandardMaterial({ color: '#8FB35A', roughness: 0.6 });
    const s = new THREE.MeshStandardMaterial({ color: '#B3241C', roughness: 0.6 });
    place(14, 0.7, 0.15, (a, x, z) => { add(new THREE.SphereGeometry(0.06, 12, 8), m, [x, H + 0.16, z]).scale.set(1.4, 0.6, 0.8); });
    place(10, 0.48, 0.5, (a, x, z) => add(new THREE.CylinderGeometry(0.008, 0.008, 0.13, 5), s, [x, H + 0.19, z], [0, a, 1.4]));
  } else if (toppings === 'shards') {
    const m = new THREE.MeshPhysicalMaterial({ color: '#2B130B', roughness: 0.2, clearcoat: 0.6 });
    place(7, 0.66, 0.4, (a, x, z) => add(new THREE.BoxGeometry(0.24, 0.36, 0.025), m, [x, H + 0.26, z], [0.3, -a, 0.25]));
  }
  return group;
}

export default function BuilderCakeCanvas({ baseColor, creamColor, glazeColor, toppings = 'none', sliceCount = 0, isSpinning = true }) {
  const host = useRef(null);
  const ctx = useRef(null);
  const spin = useRef(isSpinning);
  spin.current = isSpinning;

  useEffect(() => {
    const el = host.current;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);
    scene.add(new THREE.HemisphereLight('#FFF6EA', '#6B5A4E', 1.1));
    const key = new THREE.DirectionalLight('#FFF3E2', 2.6); key.position.set(5, 9, 7); key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024); key.shadow.camera.left = -4; key.shadow.camera.right = 4; key.shadow.camera.top = 5; key.shadow.camera.bottom = -3; key.shadow.bias = -0.0015;
    scene.add(key);
    const fill = new THREE.DirectionalLight('#FFD9B8', 1.1); fill.position.set(-6, 4, -5); scene.add(fill);
    const board = new THREE.Mesh(new THREE.BoxGeometry(B * 2, 0.12, B * 2), new THREE.MeshStandardMaterial({ color: '#F8F8F8', roughness: 0.86 }));
    board.position.y = -0.06; board.receiveShadow = true; board.castShadow = true; scene.add(board);
    const sh = new THREE.Mesh(new THREE.CircleGeometry(R + 0.34, 40), new THREE.MeshBasicMaterial({ map: softShadow(), transparent: true, depthWrite: false, opacity: 0.8 }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = 0.004; scene.add(sh);
    const pivot = new THREE.Group(); pivot.rotation.y = -0.5; scene.add(pivot);
    const state = { scene, camera, renderer, pivot, cake: null, dragging: false, lastX: 0, lastY: 0 };
    ctx.current = state;

    const resize = () => {
      const w = Math.max(el.clientWidth, 1), h = Math.max(el.clientHeight, 1);
      renderer.setSize(w, h, false); camera.aspect = w / h;
      const d = w / h < 1 ? 11.6 : 10.2;
      camera.position.set(0, w / h < 1 ? 4.9 : 4.2, d); camera.lookAt(0, 0.55, 0); camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(el);

    const TILT_MIN = 0;
    const TILT_MAX = 1.31; // ~75 degrees top-down
    const down = (e) => { state.dragging = true; state.lastX = e.clientX; state.lastY = e.clientY; renderer.domElement.setPointerCapture?.(e.pointerId); };
    const move = (e) => {
      if (!state.dragging) return;
      pivot.rotation.y += (e.clientX - state.lastX) * 0.009;
      pivot.rotation.x = Math.max(TILT_MIN, Math.min(TILT_MAX, pivot.rotation.x + (e.clientY - state.lastY) * 0.008));
      state.lastX = e.clientX;
      state.lastY = e.clientY;
    };
    const up = () => { state.dragging = false; };
    const dom = renderer.domElement;
    dom.style.touchAction = 'none'; dom.style.cursor = 'grab';
    dom.addEventListener('pointerdown', down); window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);

    let raf, prev = performance.now();
    const loop = (now) => {
      const dt = Math.min((now - prev) / 1000, 0.05); prev = now;
      if (spin.current && !state.dragging) pivot.rotation.y += dt * 0.35;
      renderer.render(scene, camera); raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
      dom.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up);
      if (state.cake) disposeGroup(state.cake);
      board.geometry.dispose(); board.material.dispose(); sh.geometry.dispose(); sh.material.map.dispose(); sh.material.dispose();
      renderer.dispose(); el.removeChild(dom); ctx.current = null;
    };
  }, []);

  useEffect(() => {
    const state = ctx.current;
    if (!state) return;
    if (state.cake) { state.pivot.remove(state.cake); disposeGroup(state.cake); }
    state.cake = buildCake({ baseColor, creamColor, glazeColor, toppings, sliceCount });
    state.pivot.add(state.cake);
  }, [baseColor, creamColor, glazeColor, toppings, sliceCount]);

  return <div id="builder-3d-stage" ref={host} className="bp-stage__canvas" aria-label="3D cake preview" />;
}
