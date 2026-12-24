import { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Html, Lightformer, OrbitControls, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { SIZES, SPONGES, FILLINGS, FROSTINGS } from '../data.js';
import { creamTexture, spongeTexture, fillingTexture } from '../lib/textures.js';
import { cakeState } from '../data/menuCatalog.js';

const SEG = 64, WHITE = '#F8F8F8', DARK = '#2B120A', worldPos = new THREE.Vector3();
const rand = (seed) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const ring = (n, rad, seed = 1) => { const r = rand(seed); return Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + (r() - 0.5) * 0.25, d = rad * (0.9 + r() * 0.2); return { a, x: Math.cos(a) * d, z: Math.sin(a) * d, r: r() }; }); };

let shadowMap;
function softShadow() {
  if (shadowMap) return shadowMap;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), grad = g.createRadialGradient(64, 64, 8, 64, 64, 64);
  grad.addColorStop(0, 'rgba(0,0,0,0.62)'); grad.addColorStop(0.6, 'rgba(0,0,0,0.3)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
  return (shadowMap = new THREE.CanvasTexture(c));
}

/* Cut planes for the builder slice view. */
export function slicePasses(slice) {
  const front = Math.PI / 2, plane = (a) => new THREE.Plane().setFromNormalAndCoplanarPoint(new THREE.Vector3(Math.cos(a), 0, Math.sin(a)), new THREE.Vector3());
  if (!slice) return [[]];
  const w = (slice * Math.PI) / 4;
  if (slice >= 8) return [[plane(front - Math.PI / 8), plane(front + Math.PI / 8)]];
  if (slice === 4) return [[plane(front).negate()]];
  if (w < Math.PI) return [[plane(front - w / 2).negate()], [plane(front + w / 2).negate()]];
  return [[plane(front + w / 2), plane(front - w / 2)]];
}

function plaqueTexture(text) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256;
  const g = c.getContext('2d'), msg = (text || '').trim();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = msg ? '#5A2E1E' : '#C4B2A2';
  g.font = `italic ${msg ? 600 : 500} ${msg ? 110 : 92}px "Cormorant Garamond", Georgia, serif`;
  g.fillText(msg || 'Coco Essence', 512, 132);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* Small garnish pieces. Each takes the clipping planes of the current pass. */
function Blob({ p, c, s = [1, 1, 1], rot = [0, 0, 0], rough = 0.72, clear = 0, planes }) {
  return <mesh position={p} scale={s} rotation={rot} castShadow><sphereGeometry args={[1, 18, 14]} /><meshPhysicalMaterial color={c} roughness={rough} metalness={0} clearcoat={clear} clearcoatRoughness={0.15} clippingPlanes={planes} /></mesh>;
}
function Rosette({ x, z, y, s, c, clear = 0, planes }) {
  return (
    <group position={[x, y, z]}>
      <Blob p={[0, s * 0.3, 0]} c={c} s={[s, s * 0.7, s]} clear={clear} planes={planes} />
      <Blob p={[0, s * 0.95, 0]} c={c} s={[s * 0.66, s * 0.5, s * 0.66]} clear={clear} planes={planes} />
      <Blob p={[0, s * 1.45, 0]} c={c} s={[s * 0.34, s * 0.34, s * 0.34]} clear={clear} planes={planes} />
    </group>
  );
}
function Flat({ p, c, s, rot = [-Math.PI / 2, 0, 0], rough = 0.6, metal = 0, planes }) {
  return <mesh position={p} rotation={rot}><circleGeometry args={[s, 10]} /><meshStandardMaterial color={c} roughness={rough} metalness={metal} side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-1} clippingPlanes={planes} /></mesh>;
}

export function Cake({ state, slice = 0, parked = false }) {
  const size = SIZES.find((s) => s.id === state.size) || SIZES[1];
  const sp = SPONGES.find((s) => s.id === state.sponge) || SPONGES[0];
  const fl = FILLINGS.find((f) => f.id === state.filling) || FILLINGS[0];
  const fr = FROSTINGS.find((f) => f.id === state.frosting) || FROSTINGS[0];
  const R = size.radius, H = size.height, R_O = R + 0.08, B = R + 0.34, k = 1.55 / B;
  const outer = useRef();
  const passes = useMemo(() => slicePasses(slice), [slice]);
  const creamMap = useMemo(() => creamTexture(fr.color, fr.dark), [fr]);
  const spongeMap = useMemo(() => spongeTexture(sp), [sp]);
  const fillMap = useMemo(() => fillingTexture(fl), [fl]);
  const [fontTick, setFontTick] = useState(0);
  useEffect(() => { let on = true; document.fonts?.ready.then(() => on && setFontTick((t) => t + 1)); return () => { on = false; }; }, []);
  const msgMap = useMemo(() => plaqueTexture(state.message), [state.message, fontTick]);
  useEffect(() => () => msgMap.dispose(), [msgMap]);

  /* Depth scaling: front cake grows to 1.2x, back cakes shrink to 0.85x (angle based). */
  useFrame((_, dt) => {
    if (parked) return;
    const g = outer.current;
    if (!g) return;
    g.getWorldPosition(worldPos);
    const r = Math.hypot(worldPos.x, worldPos.z);
    const t = r < 0.01 ? 0.5 : THREE.MathUtils.smoothstep(worldPos.z / r, -1, 1);
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, 0.85 + 0.3 * t, Math.min(1, dt * 6)));
  });

  const look = state.cherries ? 'cherry' : state.pistachios ? 'thandai' : state.chips ? 'cookie'
    : state.macarons ? 'party' : ({ mango: 'mango', mascarpone: 'tiramisu', fig: 'fig', ganache: 'london', cherry: 'cherry', cocoa: 'party' }[fr.id] || 'plain');
  const glaze = (look === 'london' || look === 'party' || state.drip) && look !== 'cookie' && look !== 'fig';
  const dome = look === 'cookie' || look === 'fig', tierH = look === 'party' ? H * 0.52 : 0, topY = H + tierH;
  const drips = useMemo(() => { const r = rand(9); return Array.from({ length: 18 }, (_, i) => ({ a: (i / 18) * Math.PI * 2, len: 0.22 + r() * 0.46, w: 0.085 + r() * 0.045 })); }, []);

  const body = (pl, key) => {
    const sH = H / 3;
    return (
      <group key={key}>
        {[0, 1, 2].map((i) => <mesh key={`s${i}`} position={[0, sH * (i + 0.5), 0]} castShadow receiveShadow><cylinderGeometry args={[R, R, sH, SEG]} /><meshStandardMaterial map={spongeMap} roughness={0.82} clippingPlanes={pl} clipShadows /></mesh>)}
        {[1, 2].map((i) => <mesh key={`f${i}`} position={[0, sH * i, 0]}><cylinderGeometry args={[R + 0.006, R + 0.006, H * 0.05, SEG]} /><meshStandardMaterial map={fillMap} roughness={0.5} clippingPlanes={pl} /></mesh>)}
        {/* Solid cream shell, closed top and thick piped rim */}
        <mesh position={[0, H / 2, 0]} castShadow receiveShadow><cylinderGeometry args={[R_O, R_O, H, SEG]} /><meshStandardMaterial map={creamMap} bumpMap={creamMap} bumpScale={0.55} roughness={0.74} clippingPlanes={pl} clipShadows /></mesh>
        <mesh position={[0, H + 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[R_O, SEG]} /><meshStandardMaterial map={creamMap} roughness={0.74} polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-1} clippingPlanes={pl} /></mesh>
        <mesh position={[0, H - 0.005, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[R_O - 0.01, 0.07, 14, SEG]} /><meshStandardMaterial map={creamMap} bumpMap={creamMap} bumpScale={0.6} roughness={0.72} clippingPlanes={pl} /></mesh>

        {/* Rustic domed crown for tea cake and choc-chip cake */}
        {dome && <mesh position={[0, H, 0]} scale={[1, 0.46, 1]} castShadow><sphereGeometry args={[R_O * 0.96, SEG, 24, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={look === 'fig' ? '#8A5A3C' : '#D9A55C'} roughness={0.74} clippingPlanes={pl} clipShadows /></mesh>}

        {/* Glossy ganache cap and thick rounded drips */}
        {glaze && <>
          <mesh position={[0, H + 0.068, 0]} castShadow><cylinderGeometry args={[R_O + 0.04, R_O + 0.03, 0.14, SEG]} /><meshPhysicalMaterial color={DARK} roughness={0.16} clearcoat={0.9} clearcoatRoughness={0.12} polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-1} clippingPlanes={pl} clipShadows /></mesh>
          <mesh position={[0, H + 0.133, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[R_O + 0.03, 0.075, 14, SEG]} /><meshPhysicalMaterial color={DARK} roughness={0.16} clearcoat={0.9} clearcoatRoughness={0.12} polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-1} clippingPlanes={pl} /></mesh>
          {drips.map((d, i) => <mesh key={i} position={[Math.cos(d.a) * (R_O + 0.045), H + 0.06 - d.len / 2, Math.sin(d.a) * (R_O + 0.045)]}><capsuleGeometry args={[d.w, d.len, 6, 12]} /><meshPhysicalMaterial color={DARK} roughness={0.16} clearcoat={0.9} clearcoatRoughness={0.12} clippingPlanes={pl} /></mesh>)}
        </>}

        {/* Fruit glaze disc under the Misu toppings */}
        {(look === 'mango' || look === 'cherry') && <mesh position={[0, H + 0.04, 0]}><cylinderGeometry args={[R_O * 0.97, R_O * 0.97, 0.06, SEG]} /><meshPhysicalMaterial color={look === 'mango' ? '#F29A1F' : '#9E1428'} roughness={0.15} clearcoat={0.85} clearcoatRoughness={0.15} polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-1} clippingPlanes={pl} /></mesh>}

        {/* Mascarpone pillows, cocoa dust and fruit */}
        {(look === 'tiramisu' || look === 'mango' || look === 'cherry') && <>
          {ring(7, R_O * 0.66, 3).map((p, i) => <Blob key={`p${i}`} p={[p.x, H + 0.16, p.z]} c={look === 'mango' ? '#F5B23F' : look === 'tiramisu' ? '#EBD5B4' : '#F3E0C8'} s={[0.24, 0.19, 0.24]} planes={pl} />)}
          <Blob p={[0, H + 0.2, 0]} c={look === 'mango' ? '#F7BC4C' : look === 'tiramisu' ? '#E6CDA8' : '#F1DCC2'} s={[0.3, 0.22, 0.3]} planes={pl} />
        </>}
        {look === 'tiramisu' && ring(22, R_O * 0.8, 5).map((p, i) => <Flat key={`c${i}`} p={[p.x, H + 0.214 + p.r * 0.09, p.z]} c="#4A2A1A" s={0.035 + p.r * 0.035} rough={0.85} planes={pl} />)}
        {look === 'mango' && ring(9, R_O * 0.62, 6).map((p, i) => <mesh key={`m${i}`} position={[p.x, H + 0.32 + p.r * 0.05, p.z]} rotation={[p.r * 0.5, p.a, 0.2]} castShadow><boxGeometry args={[0.15, 0.15, 0.15]} /><meshPhysicalMaterial color="#F7A81B" roughness={0.22} clearcoat={0.85} clearcoatRoughness={0.15} clippingPlanes={pl} /></mesh>)}
        {look === 'cherry' && ring(8, R_O * 0.6, 7).map((p, i) => <Blob key={`ch${i}`} p={[p.x, H + 0.34, p.z]} c="#A8122C" s={[0.14, 0.14, 0.14]} rough={0.12} clear={1} planes={pl} />)}

        {/* London Viral: caramel swirls and chocolate shards */}
        {look === 'london' && <>
          {ring(5, R_O * 0.64, 11).map((p, i) => <Rosette key={`r${i}`} x={p.x} z={p.z} y={H + 0.13} s={0.22} c="#D08C3F" clear={0.5} planes={pl} />)}
          <Rosette x={0} z={0} y={H + 0.13} s={0.26} c="#D08C3F" clear={0.5} planes={pl} />
          {ring(5, R_O * 0.8, 12).map((p, i) => <mesh key={`sh${i}`} position={[p.x, H + 0.34, p.z]} rotation={[0.3 + p.r * 0.3, -p.a, 0.25]} castShadow><boxGeometry args={[0.26, 0.36, 0.025]} /><meshPhysicalMaterial color="#2B130B" roughness={0.22} clearcoat={0.6} clearcoatRoughness={0.2} clippingPlanes={pl} /></mesh>)}
        </>}

        {/* Thandai: saffron rosettes, pistachio slivers, saffron strands and rose petals */}
        {look === 'thandai' && <>
          {ring(6, R_O * 0.66, 13).map((p, i) => <Rosette key={`r${i}`} x={p.x} z={p.z} y={H} s={0.24} c="#F0C272" planes={pl} />)}
          <Rosette x={0} z={0} y={H} s={0.3} c="#F3CC86" planes={pl} />
          {ring(24, R_O * 0.84, 14).map((p, i) => <Flat key={`pi${i}`} p={[p.x, H + 0.03 + p.r * 0.14, p.z]} c="#8FB35A" s={0.04 + p.r * 0.045} planes={pl} />)}
          {ring(12, R_O * 0.55, 15).map((p, i) => <mesh key={`sf${i}`} position={[p.x, H + 0.2, p.z]} rotation={[0, p.a, Math.PI / 2 + p.r * 0.5]}><cylinderGeometry args={[0.008, 0.008, 0.13, 5]} /><meshStandardMaterial color="#B3241C" roughness={0.6} clippingPlanes={pl} /></mesh>)}
          {ring(10, R_O * 0.88, 16).map((p, i) => <Flat key={`pe${i}`} p={[p.x, H + 0.04, p.z]} c="#B84463" s={0.055 + p.r * 0.03} rot={[-Math.PI / 2 + 0.2, p.a, 0]} planes={pl} />)}
        </>}

        {/* Fig & Almond: fig slices and roasted almonds on the dome */}
        {look === 'fig' && <>
          {ring(4, R_O * 0.62, 17).map((p, i) => <group key={`fg${i}`} position={[p.x, H + 0.42, p.z]} rotation={[0.5, p.a, 0]}><mesh castShadow><cylinderGeometry args={[0.16, 0.16, 0.06, 24]} /><meshStandardMaterial color="#6B2145" roughness={0.55} clippingPlanes={pl} /></mesh><mesh position={[0, 0.034, 0]}><cylinderGeometry args={[0.12, 0.12, 0.012, 24]} /><meshStandardMaterial color="#E0607A" roughness={0.5} clippingPlanes={pl} /></mesh></group>)}
          {ring(9, R_O * 0.82, 18).map((p, i) => <Blob key={`al${i}`} p={[p.x, H + 0.18, p.z]} c="#B9793B" s={[0.1, 0.045, 0.065]} rot={[0, p.a, 0.2]} rough={0.6} planes={pl} />)}
        </>}

        {/* Butter Choc-Chip: dark chunks on the golden dome */}
        {look === 'cookie' && ring(24, R_O * 0.82, 19).map((p, i) => <mesh key={`cp${i}`} position={[p.x, H + 0.38 - p.r * 0.14, p.z]} rotation={[p.r * 0.6, p.a, 0.3]} castShadow><boxGeometry args={[0.11 + p.r * 0.05, 0.08, 0.1]} /><meshStandardMaterial color="#2E160D" roughness={0.4} clippingPlanes={pl} /></mesh>)}

        {/* Celebration cake: second tier, berry wreath and cream dollops */}
        {look === 'party' && <>
          <mesh position={[0, H + tierH / 2, 0]} castShadow><cylinderGeometry args={[R_O * 0.66, R_O * 0.66, tierH, SEG]} /><meshStandardMaterial map={creamMap} roughness={0.72} clippingPlanes={pl} clipShadows /></mesh>
          <mesh position={[0, H + tierH + 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[R_O * 0.66, SEG]} /><meshStandardMaterial map={creamMap} roughness={0.72} polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-1} clippingPlanes={pl} /></mesh>
          <mesh position={[0, H + tierH - 0.005, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[R_O * 0.64, 0.06, 12, SEG]} /><meshStandardMaterial map={creamMap} roughness={0.72} clippingPlanes={pl} /></mesh>
          {ring(9, R_O * 0.48, 21).map((p, i) => <Blob key={`b${i}`} p={[p.x, H + tierH + 0.11, p.z]} c="#B0122B" s={[0.12, 0.12, 0.12]} rough={0.1} clear={1} planes={pl} />)}
          {ring(7, R_O * 0.8, 22).map((p, i) => <Rosette key={`d${i}`} x={p.x} z={p.z} y={H} s={0.2} c="#F4E3C8" planes={pl} />)}
          <Rosette x={0} z={0} y={H + tierH + 0.03} s={0.24} c="#F4E3C8" planes={pl} />
        </>}

        {/* Edible gold leaf */}
        {(state.gold || look === 'party') && ring(18, R_O * 0.86, 23).map((p, i) => <Flat key={`g${i}`} p={[p.x, topY + 0.03 + p.r * 0.05, p.z]} c="#E8C069" s={0.035 + p.r * 0.05} rot={[-Math.PI / 2 + p.r * 0.8, p.a, p.a]} rough={0.24} metal={1} planes={pl} />)}
      </group>
    );
  };

  return (
    <group ref={outer} position={[0, 0.3, 0]}>
      <group position={[0, 0.1, 0]} scale={k}>
        {/* Compact matte white square board and soft contact shadow */}
        <RoundedBox args={[B * 2, 0.12, B * 2]} radius={0.07} smoothness={4} position={[0, -0.06, 0]} castShadow receiveShadow><meshStandardMaterial color={WHITE} roughness={0.86} metalness={0} /></RoundedBox>
        <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[R_O + 0.28, 40]} /><meshBasicMaterial map={softShadow()} transparent depthWrite={false} opacity={0.75} /></mesh>
        {passes.map((pl, i) => body(pl, `p${i}`))}
        {!parked && (
          <group position={[0, topY + 0.312, R_O * 0.5]} rotation={[-0.42, 0, 0]}>
            <RoundedBox args={[1.3, 0.42, 0.08]} radius={0.05} smoothness={4} castShadow><meshStandardMaterial color="#FBF3E4" roughness={0.5} /></RoundedBox>
            <mesh position={[0, 0, 0.046]}><planeGeometry args={[1.1, 0.27]} /><meshBasicMaterial map={msgMap} transparent depthWrite={false} toneMapped={false} /></mesh>
          </group>
        )}
      </group>
    </group>
  );
}

export class CanvasBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

export default function CakeScene({ state, slice }) {
  return (
    <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 2.85, 6.5], fov: 30, near: 0.1, far: 60 }} gl={{ antialias: true, alpha: true, localClippingEnabled: true }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.04; }}>
      <Suspense fallback={null}>
        <ambientLight intensity={0.5} />
        <hemisphereLight args={['#FFF6EA', '#C9A48F', 0.5]} />
        <directionalLight position={[5, 9, 7]} intensity={2.4} color="#FFF4E4" castShadow />
        <directionalLight position={[-6, 4, -7]} intensity={1.6} color="#FFD2A0" />
        <Environment resolution={256} frames={1}>
          <Lightformer form="rect" intensity={2.4} color="#FFF7EF" position={[0, 5, 1]} scale={[9, 5, 1]} rotation-x={Math.PI / 2} />
          <Lightformer form="ring" intensity={3} color="#FFE1D6" position={[5, 2, -1]} scale={3.5} />
          <Lightformer form="rect" intensity={1.6} color="#FFE9C4" position={[-4.5, 2.5, 2]} scale={[3, 5, 1]} rotation-y={Math.PI / 2.4} />
        </Environment>
        <Cake state={state} slice={slice} />
        <ContactShadows position={[0, 0.02, 0]} opacity={0.42} scale={7.6} blur={2.6} far={3.2} resolution={512} frames={1} color="#3A241C" />
        <OrbitControls makeDefault target={[0, 0.6, 0]} enablePan={false} enableDamping dampingFactor={0.08} autoRotate autoRotateSpeed={0.9} minPolarAngle={0.35} maxPolarAngle={1.46} minDistance={4.6} maxDistance={10} />
      </Suspense>
    </Canvas>
  );
}

const SHELF_Y = { 1: 1.72, 2: 0.08, 3: -1.56 };
const BOARD_LIFT = 0.342;

function Plank({ y, width }) {
  return (
    <group position={[0, y - 0.07, 0]}>
      <mesh receiveShadow position={[0, 0, 0]}>
        <boxGeometry args={[width, 0.09, 2.15]} />
        <meshStandardMaterial color="#E4C396" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.05, 1.02]}>
        <boxGeometry args={[width, 0.07, 0.07]} />
        <meshStandardMaterial color="#C9A06E" roughness={0.74} />
      </mesh>
    </group>
  );
}

function FrameCamera() {
  const { camera, size, invalidate } = useThree();
  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1);
    camera.fov = aspect < 0.78 ? 46 : aspect < 1.05 ? 38 : 32;
    camera.position.set(0, 0.22, aspect < 0.78 ? 11.4 : aspect < 1.05 ? 9.8 : 8.55);
    camera.lookAt(0, 0.12, 0);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size, invalidate]);
  return null;
}

function slotX(index, count, span) {
  if (count <= 1) return 0;
  return (index - (count - 1) / 2) * (span / (count - 1));
}

/* One forward-facing case: three wooden shelves, no turntable. */
export function ShowcaseCanvas({ items, onSelect }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => { invalidate(); }, [invalidate, items]);
  const byShelf = [1, 2, 3].map((shelf) => items.filter((item) => Number(item.shelf) === shelf));
  return (
    <>
      <FrameCamera />
      <ambientLight intensity={0.78} />
      <hemisphereLight args={['#FFF8EF', '#E7D2BC', 0.42]} />
      <directionalLight position={[2.5, 8, 6]} intensity={1.7} color="#FFF6EA" />
      <directionalLight position={[-4, 3.5, 3]} intensity={0.65} color="#FFE3C6" />
      {[1, 2, 3].map((shelf) => <Plank key={shelf} y={SHELF_Y[shelf]} width={shelf === 3 ? 7.7 : 7.15} />)}
      {byShelf.map((row, shelfIndex) => {
        const shelf = shelfIndex + 1;
        const slots = shelf === 3 ? row.length + 1 : row.length;
        const span = shelf === 3 ? 6.7 : 6.15;
        const scale = shelf === 3 ? 0.3 : 0.36;
        return row.map((item, index) => {
          const x = slotX(index, slots, span);
          const y = SHELF_Y[shelf] - BOARD_LIFT * scale;
          return (
            <group key={item.id}>
              <group
                position={[x, y, 0.12]}
                scale={scale}
                onClick={(e) => { e.stopPropagation(); onSelect(item.id); }}
              >
                <Cake state={cakeState(item)} parked />
              </group>
              <Html position={[x, SHELF_Y[shelf] - 0.34, 1.12]} center zIndexRange={[30, 0]} distanceFactor={7.2}>
                <button type="button" className="chalk" onClick={() => onSelect(item.id)}>
                  <strong>{item.name}</strong>
                  <em>₹{Number(item.price).toLocaleString('en-IN')}</em>
                </button>
              </Html>
            </group>
          );
        });
      })}
      <Html position={[slotX(byShelf[2].length, byShelf[2].length + 1, 6.7), SHELF_Y[3] + 0.28, 1.05]} center zIndexRange={[30, 0]} distanceFactor={7.2}>
        <div className="soon-card">More coming soon...</div>
      </Html>
    </>
  );
}

export function ShowcaseStage({ items, onSelect }) {
  return (
    <Canvas
      className="case-webgl"
      dpr={[1, 1.35]}
      frameloop="demand"
      camera={{ position: [0, 0.22, 8.55], fov: 32, near: 0.1, far: 40 }}
      gl={{ antialias: true, alpha: true, localClippingEnabled: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
    >
      <ShowcaseCanvas items={items} onSelect={onSelect} />
    </Canvas>
  );
}
