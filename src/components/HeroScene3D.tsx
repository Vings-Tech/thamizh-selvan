import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function seededRandom(seedStart: number) {
  let seed = seedStart;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/** Deterministic organic surface radius multiplier for the boulder so rope cords hug tightly */
function boulderNoise(dir: THREE.Vector3): number {
  const n1 = Math.sin(dir.x * 3.1 + dir.y * 2.3) * 0.045;
  const n2 = Math.cos(dir.z * 3.7 - dir.x * 1.9) * 0.038;
  const n3 = Math.sin(dir.y * 5.2 + dir.z * 2.8) * 0.024;
  return 1 + n1 + n2 + n3;
}

function getBoulderSurfacePoint(
  dir: THREE.Vector3,
  scaleX: number,
  scaleY: number,
  scaleZ: number,
  offset = 0
): THREE.Vector3 {
  const n = boulderNoise(dir);
  const p = dir.clone().normalize();
  p.set(p.x * scaleX * n, p.y * scaleY * n, p.z * scaleZ * n);
  if (offset !== 0) {
    const radial = p.clone().normalize();
    p.addScaledVector(radial, offset);
  }
  return p;
}

function createStoneTextures(maxAnisotropy: number) {
  const size = 512;
  const albedo = document.createElement('canvas');
  albedo.width = size;
  albedo.height = size;
  const aCtx = albedo.getContext('2d');

  const bump = document.createElement('canvas');
  bump.width = size;
  bump.height = size;
  const bCtx = bump.getContext('2d');

  const rand = seededRandom(4821);

  if (aCtx && bCtx) {
    // Soft charcoal-graphite stone base matching the drawing
    aCtx.fillStyle = '#4B5058';
    aCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    // Blotchy graphite shading planes (light top face, deep shaded bottom crevices)
    for (let i = 0; i < 180; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 16 + rand() * 58;
      const isLight = rand() > 0.48;
      const grad = aCtx.createRadialGradient(x, y, 2, x, y, r);
      grad.addColorStop(
        0,
        isLight
          ? `rgba(148, 155, 166, ${0.18 + rand() * 0.16})`
          : `rgba(22, 25, 32, ${0.22 + rand() * 0.2})`
      );
      grad.addColorStop(1, 'rgba(75, 80, 88, 0)');
      aCtx.fillStyle = grad;
      aCtx.fillRect(x - r, y - r, r * 2, r * 2);

      const bv = isLight ? 195 : 55;
      const bGrad = bCtx.createRadialGradient(x, y, 2, x, y, r);
      bGrad.addColorStop(0, `rgba(${bv}, ${bv}, ${bv}, 0.34)`);
      bGrad.addColorStop(1, 'rgba(128, 128, 128, 0)');
      bCtx.fillStyle = bGrad;
      bCtx.fillRect(x - r, y - r, r * 2, r * 2);
    }

    // Fine charcoal cross-hatching strokes across the rock surface
    aCtx.lineWidth = 1;
    for (let i = 0; i < 950; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const len = 10 + rand() * 34;
      const angle = (rand() > 0.5 ? 0.58 : -0.45) + (rand() - 0.5) * 0.25;
      const dark = rand() > 0.35;
      aCtx.strokeStyle = dark
        ? `rgba(18, 20, 26, ${0.12 + rand() * 0.16})`
        : `rgba(195, 203, 214, ${0.08 + rand() * 0.12})`;
      aCtx.beginPath();
      aCtx.moveTo(x, y);
      aCtx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
      aCtx.stroke();
    }

    // Crisp mineral tooth speckles
    for (let i = 0; i < 3200; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const tone = Math.floor(20 + rand() * 170);
      aCtx.fillStyle = `rgba(${tone}, ${tone + 3}, ${tone + 7}, 0.24)`;
      aCtx.fillRect(x, y, 1.8, 1.8);

      const bt = Math.floor(35 + rand() * 185);
      bCtx.fillStyle = `rgba(${bt}, ${bt}, ${bt}, 0.35)`;
      bCtx.fillRect(x, y, 2, 2);
    }
  }

  const map = new THREE.CanvasTexture(albedo);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = Math.min(8, maxAnisotropy);
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = Math.min(4, maxAnisotropy);
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

function createButterflyWingTexture(
  isForewing: boolean,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Crisp pure white base wing surface
    ctx.fillStyle = '#F7F7F5';
    ctx.fillRect(0, 0, w, h);

    // Soft graphite dusting radiating lightly from the thorax hinge (left edge)
    const baseGrad = ctx.createRadialGradient(20, isForewing ? 340 : 180, 10, 120, 260, 260);
    baseGrad.addColorStop(0, 'rgba(18, 18, 20, 0.72)');
    baseGrad.addColorStop(0.28, 'rgba(42, 42, 46, 0.28)');
    baseGrad.addColorStop(0.65, 'rgba(245, 245, 243, 0)');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, w, h);

    // Bold velvety ink-black outer margin frame (gives classic real butterfly look)
    const borderGrad = ctx.createLinearGradient(0, 0, w, 0);
    borderGrad.addColorStop(0, 'rgba(17, 17, 19, 0.0)');
    borderGrad.addColorStop(0.68, 'rgba(17, 17, 19, 0.0)');
    borderGrad.addColorStop(0.79, 'rgba(17, 17, 19, 0.88)');
    borderGrad.addColorStop(1, 'rgba(12, 12, 14, 1.0)');
    ctx.fillStyle = borderGrad;
    ctx.fillRect(0, 0, w, h);

    // Top/leading edge black costa border on forewing
    if (isForewing) {
      const topGrad = ctx.createLinearGradient(0, 0, 0, 140);
      topGrad.addColorStop(0, 'rgba(12, 12, 14, 0.96)');
      topGrad.addColorStop(0.5, 'rgba(17, 17, 19, 0.52)');
      topGrad.addColorStop(1, 'rgba(17, 17, 19, 0)');
      ctx.fillStyle = topGrad;
      ctx.fillRect(0, 0, w, 140);
    } else {
      const bottomGrad = ctx.createLinearGradient(0, h, 0, h - 130);
      bottomGrad.addColorStop(0, 'rgba(12, 12, 14, 0.95)');
      bottomGrad.addColorStop(0.52, 'rgba(17, 17, 19, 0.42)');
      bottomGrad.addColorStop(1, 'rgba(17, 17, 19, 0)');
      ctx.fillStyle = bottomGrad;
      ctx.fillRect(0, h - 130, w, 130);
    }

    // Realistic black anatomical wing veins fanning cleanly from base cell
    const originX = 12;
    const originY = isForewing ? 370 : 150;

    // Central discal cell loop
    ctx.strokeStyle = '#111214';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (isForewing) {
      ctx.moveTo(originX, originY);
      ctx.quadraticCurveTo(135, 290, 260, 210);
      ctx.quadraticCurveTo(195, 285, 215, 340);
      ctx.closePath();
    } else {
      ctx.moveTo(originX, originY);
      ctx.quadraticCurveTo(120, 145, 225, 215);
      ctx.quadraticCurveTo(145, 240, originX, originY + 28);
    }
    ctx.stroke();

    // Primary veins radiating into outer black border
    const veinTargets = isForewing
      ? [
          [210, 80, 495, 42],
          [255, 135, 505, 108],
          [265, 195, 508, 176],
          [250, 240, 505, 248],
          [232, 282, 498, 326],
          [215, 330, 480, 398],
          [165, 395, 430, 468],
        ]
      : [
          [185, 142, 486, 118],
          [218, 185, 504, 188],
          [222, 220, 498, 262],
          [198, 250, 465, 345],
          [150, 270, 398, 418],
          [98, 278, 315, 468],
        ];

    veinTargets.forEach(([cx, cy, ex, ey], idx) => {
      ctx.strokeStyle = '#111214';
      ctx.lineWidth = idx < 3 ? 6.5 : 5.2;
      ctx.beginPath();
      ctx.moveTo(originX + (idx > 2 ? 12 : 0), originY + (isForewing ? -8 : 8));
      ctx.quadraticCurveTo(cx, cy, ex, ey);
      ctx.stroke();
    });

    // Crisp delicate white sub-marginal spots nestled inside the black border
    ctx.fillStyle = '#FFFFFF';
    const spotCount = 7;
    for (let i = 0; i < spotCount; i++) {
      const t = (i + 0.5) / spotCount;
      const sy = isForewing ? 58 + t * 380 : 88 + t * 340;
      const sx = isForewing ? 446 - Math.abs(t - 0.5) * 26 : 440 - Math.abs(t - 0.45) * 34;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 13, 8.5, isForewing ? 0.12 : -0.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(sx + 34, sy + 6, 8, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle delicate graphite scale grain so wings feel organic, never plastic
    const rand = seededRandom(isForewing ? 9012 : 4421);
    for (let i = 0; i < 420; i++) {
      const x = rand() * w;
      const y = rand() * h;
      ctx.fillStyle =
        rand() > 0.5 ? 'rgba(17, 17, 19, 0.08)' : 'rgba(255, 255, 255, 0.12)';
      ctx.fillRect(x, y, 2, 2);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

function createGroundShadowTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const rand = seededRandom(3141);
    const grad = ctx.createRadialGradient(240, 128, 12, 240, 128, 220);
    grad.addColorStop(0, 'rgba(17, 19, 24, 0.44)');
    grad.addColorStop(0.45, 'rgba(17, 19, 24, 0.22)');
    grad.addColorStop(0.75, 'rgba(17, 19, 24, 0.08)');
    grad.addColorStop(1, 'rgba(17, 19, 24, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle hand-sketched graphite shadow strokes extending rightwards just like the reference drawing
    for (let i = 0; i < 190; i++) {
      const y = 78 + rand() * 100;
      const distFromCenter = Math.abs(y - 128) / 52;
      const xStart = 75 + rand() * 190;
      const len = (50 + rand() * 185) * (1 - distFromCenter * 0.45);
      ctx.strokeStyle = `rgba(17, 19, 24, ${0.12 + rand() * 0.16})`;
      ctx.lineWidth = 1.1 + rand() * 1.1;
      ctx.beginPath();
      ctx.moveTo(xStart, y);
      ctx.lineTo(xStart + len, y + (rand() - 0.5) * 4);
      ctx.stroke();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function buildWingGeometry(isForewing: boolean): THREE.ShapeGeometry {
  const shape = new THREE.Shape();
  if (isForewing) {
    // True butterfly forewing extending cleanly from thorax hinge (0,0) outward along +X
    shape.moveTo(0, 0.02);
    shape.bezierCurveTo(0.28, 0.34, 0.82, 0.78, 1.24, 0.72);
    shape.bezierCurveTo(1.36, 0.68, 1.38, 0.52, 1.28, 0.36);
    // Gentle natural scalloped outer margin
    shape.bezierCurveTo(1.22, 0.26, 1.26, 0.16, 1.18, 0.08);
    shape.bezierCurveTo(1.12, 0.02, 1.14, -0.06, 1.05, -0.11);
    shape.bezierCurveTo(0.86, -0.19, 0.42, -0.14, 0, -0.04);
  } else {
    // True rounded butterfly hindwing curving below the forewing with soft scallops
    shape.moveTo(0, -0.02);
    shape.bezierCurveTo(0.32, 0.02, 0.82, -0.08, 0.94, -0.32);
    shape.bezierCurveTo(0.99, -0.44, 0.9, -0.52, 0.86, -0.62);
    shape.bezierCurveTo(0.82, -0.74, 0.7, -0.78, 0.6, -0.84);
    shape.bezierCurveTo(0.46, -0.92, 0.26, -0.82, 0.16, -0.62);
    shape.bezierCurveTo(0.06, -0.42, 0.02, -0.2, 0, -0.02);
  }

  const geo = new THREE.ShapeGeometry(shape, 32);
  geo.computeBoundingBox();
  const bb = geo.boundingBox;
  if (bb) {
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    const spanX = Math.max(bb.max.x - bb.min.x, 0.001);
    const spanY = Math.max(bb.max.y - bb.min.y, 0.001);
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const py = pos.getY(i);
      uv.setXY(i, (px - bb.min.x) / spanX, (py - bb.min.y) / spanY);
    }
    uv.needsUpdate = true;
  }
  geo.computeVertexNormals();
  return geo;
}

// Reusable module-scope math objects (zero GC in render loop)
const _up = new THREE.Vector3(0, 1, 0);
const _knotWorld = new THREE.Vector3();
const _tailWorld = new THREE.Vector3();
const _ropeVec = new THREE.Vector3();
const _ropeMid = new THREE.Vector3();
const _ropeQuat = new THREE.Quaternion();

export function HeroScene3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    let envTexture: THREE.Texture | null = null;
    let frameId = 0;
    let disposed = false;

    const isSoftwareGl = detectSoftwareGl();
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = reducedMotionQuery.matches;

    const disposables: Array<{ dispose: () => void }> = [];

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);

    const width = Math.max(container.clientWidth, 280);
    const height = Math.max(container.clientHeight, 300);
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.setAttribute(
      'aria-label',
      'Animated 3D black-and-white butterfly struggling to pull a heavy tied stone upward while refusing to give up'
    );
    renderer.domElement.setAttribute('role', 'img');
    container.appendChild(renderer.domElement);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const scene = new THREE.Scene();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    camera.position.set(0.05, 0.25, 6.75);
    camera.lookAt(-0.02, -0.04, 0);

    // Pure monochrome daylight studio lighting (black & white graphite aesthetic)
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x3b3d42, 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.15);
    keyLight.position.set(4.2, 5.5, 4.4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 16;
    const sb = 3.8;
    keyLight.shadow.camera.left = -sb;
    keyLight.shadow.camera.right = sb;
    keyLight.shadow.camera.top = sb;
    keyLight.shadow.camera.bottom = -sb;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf3f4f6, 1.65);
    rimLight.position.set(-3.8, 2.6, 1.8);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xe5e7eb, 0.85);
    fillLight.position.set(-2.5, -1.6, 3.5);
    scene.add(fillLight);

    const stoneMaps = createStoneTextures(maxAnisotropy);
    const forewingTex = createButterflyWingTexture(true, maxAnisotropy);
    const hindwingTex = createButterflyWingTexture(false, maxAnisotropy);
    const groundShadowTex = createGroundShadowTexture();
    disposables.push(
      stoneMaps.map,
      stoneMaps.bumpMap,
      forewingTex,
      hindwingTex,
      groundShadowTex
    );

    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    // --- 1. Heavy Charcoal Stone (Lower Left) ---
    const stoneScaleX = 1.04;
    const stoneScaleY = 0.68;
    const stoneScaleZ = 0.84;

    const stoneBasePos = new THREE.Vector3(-0.88, -0.84, 0);
    const stoneGroup = new THREE.Group();
    stoneGroup.position.copy(stoneBasePos);
    stageGroup.add(stoneGroup);

    const stoneGeo = new THREE.SphereGeometry(1, 44, 34);
    const sPos = stoneGeo.attributes.position;
    const tempDir = new THREE.Vector3();
    for (let i = 0; i < sPos.count; i++) {
      tempDir.set(sPos.getX(i), sPos.getY(i), sPos.getZ(i));
      const p = getBoulderSurfacePoint(tempDir, stoneScaleX, stoneScaleY, stoneScaleZ, 0);
      // Slight gentle flattening along bottom so stone sits firmly on the ground
      if (p.y < -stoneScaleY * 0.72) {
        p.y = THREE.MathUtils.lerp(p.y, -stoneScaleY * 0.78, 0.45);
      }
      sPos.setXYZ(i, p.x, p.y, p.z);
    }
    stoneGeo.computeVertexNormals();

    const stoneMat = new THREE.MeshStandardMaterial({
      map: stoneMaps.map,
      bumpMap: stoneMaps.bumpMap,
      bumpScale: 0.045,
      roughness: 0.92,
      metalness: 0.06,
    });
    const stoneMesh = new THREE.Mesh(stoneGeo, stoneMat);
    stoneMesh.castShadow = !isSoftwareGl;
    stoneMesh.receiveShadow = true;
    stoneGroup.add(stoneMesh);
    disposables.push(stoneGeo, stoneMat);

    // --- 2. Crossed Twine Rope Harness Wrapping Around the Stone ---
    const ropeMat = new THREE.MeshStandardMaterial({
      color: 0x262a33,
      roughness: 0.88,
      metalness: 0.08,
    });
    disposables.push(ropeMat);

    const ropeWrapOffset = 0.028;

    // Horizontal equator cord loop
    const hLoopPts: THREE.Vector3[] = [];
    for (let i = 0; i < 48; i++) {
      const theta = (i / 48) * Math.PI * 2;
      tempDir.set(Math.cos(theta), -0.06 + Math.sin(theta * 2) * 0.025, Math.sin(theta));
      hLoopPts.push(
        getBoulderSurfacePoint(tempDir, stoneScaleX, stoneScaleY, stoneScaleZ, ropeWrapOffset)
      );
    }
    const hLoopGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(hLoopPts, true),
      72,
      0.017,
      8,
      true
    );
    stoneGroup.add(new THREE.Mesh(hLoopGeo, ropeMat));
    disposables.push(hLoopGeo);

    // First diagonal harness loop crossing over top-right shoulder
    const vLoop1Pts: THREE.Vector3[] = [];
    for (let i = 0; i < 48; i++) {
      const theta = (i / 48) * Math.PI * 2;
      tempDir.set(
        Math.cos(theta) * 0.36 + 0.14,
        Math.sin(theta),
        Math.cos(theta) * 0.93
      );
      vLoop1Pts.push(
        getBoulderSurfacePoint(tempDir, stoneScaleX, stoneScaleY, stoneScaleZ, ropeWrapOffset)
      );
    }
    const vLoop1Geo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(vLoop1Pts, true),
      72,
      0.017,
      8,
      true
    );
    stoneGroup.add(new THREE.Mesh(vLoop1Geo, ropeMat));
    disposables.push(vLoop1Geo);

    // Second diagonal harness loop crisscrossing under the same knot
    const vLoop2Pts: THREE.Vector3[] = [];
    for (let i = 0; i < 48; i++) {
      const theta = (i / 48) * Math.PI * 2;
      tempDir.set(
        Math.cos(theta) * 0.62 + 0.08,
        Math.sin(theta),
        -Math.cos(theta) * 0.78
      );
      vLoop2Pts.push(
        getBoulderSurfacePoint(tempDir, stoneScaleX, stoneScaleY, stoneScaleZ, ropeWrapOffset)
      );
    }
    const vLoop2Geo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(vLoop2Pts, true),
      72,
      0.016,
      8,
      true
    );
    stoneGroup.add(new THREE.Mesh(vLoop2Geo, ropeMat));
    disposables.push(vLoop2Geo);

    // Sculpted knot right on the stone's upper-right shoulder
    const knotDir = new THREE.Vector3(0.46, 0.85, 0.24).normalize();
    const knotLocalPos = getBoulderSurfacePoint(
      knotDir,
      stoneScaleX,
      stoneScaleY,
      stoneScaleZ,
      0.045
    );
    const knotGroup = new THREE.Group();
    knotGroup.position.copy(knotLocalPos);
    stoneGroup.add(knotGroup);

    const knotTorusGeo = new THREE.TorusGeometry(0.052, 0.019, 10, 20);
    const knotA = new THREE.Mesh(knotTorusGeo, ropeMat);
    knotA.rotation.set(0.6, 0.4, 0.3);
    const knotB = new THREE.Mesh(knotTorusGeo, ropeMat);
    knotB.rotation.set(-0.5, 1.1, -0.4);
    knotB.scale.setScalar(0.86);
    knotGroup.add(knotA, knotB);
    disposables.push(knotTorusGeo);

    // Anchor node at top of knot for rope attachment
    const knotAnchor = new THREE.Object3D();
    knotAnchor.position.set(0.02, 0.04, 0);
    knotGroup.add(knotAnchor);

    // --- 3. Grounded Sketched Graphite Shadow Beneath the Stone ---
    const shadowGeo = new THREE.PlaneGeometry(3.2, 1.35);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: groundShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.9,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.set(-0.56, -1.42, 0);
    stageGroup.add(shadowMesh);
    disposables.push(shadowGeo, shadowMat);

    // --- 4. Delicate Smaller Black-and-White Butterfly (Upper Right, Pulling Upward) ---
    const butterflyBasePos = new THREE.Vector3(1.06, 0.94, 0.14);
    const butterflyGroup = new THREE.Group();
    butterflyGroup.position.copy(butterflyBasePos);
    butterflyGroup.scale.setScalar(0.56);
    // Natural upward-right flight attitude leaning into the pull
    butterflyGroup.rotation.set(0.18, -0.38, -0.58);
    stageGroup.add(butterflyGroup);

    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x121316,
      roughness: 0.72,
      metalness: 0.12,
    });

    const eyeMat = new THREE.MeshStandardMaterial({
      color: 0x050506,
      roughness: 0.25,
      metalness: 0.35,
    });

    const forewingMat = new THREE.MeshPhysicalMaterial({
      map: forewingTex,
      roughness: 0.62,
      metalness: 0.04,
      transparent: true,
      opacity: 0.96,
      sheen: 0.3,
      sheenRoughness: 0.65,
      sheenColor: new THREE.Color(0xffffff),
      side: THREE.DoubleSide,
    });

    const hindwingMat = new THREE.MeshPhysicalMaterial({
      map: hindwingTex,
      roughness: 0.62,
      metalness: 0.04,
      transparent: true,
      opacity: 0.96,
      sheen: 0.3,
      sheenRoughness: 0.65,
      sheenColor: new THREE.Color(0xffffff),
      side: THREE.DoubleSide,
    });

    disposables.push(bodyMat, eyeMat, forewingMat, hindwingMat);

    // Tapered segmented butterfly abdomen (LatheGeometry for realistic slender silhouette)
    const abdomenPts = [
      new THREE.Vector2(0.0, -0.44),
      new THREE.Vector2(0.022, -0.36),
      new THREE.Vector2(0.044, -0.22),
      new THREE.Vector2(0.052, -0.08),
      new THREE.Vector2(0.048, 0.04),
      new THREE.Vector2(0.036, 0.08),
      new THREE.Vector2(0.0, 0.08),
    ];
    const abdomenGeo = new THREE.LatheGeometry(abdomenPts, 20);
    const abdomenMesh = new THREE.Mesh(abdomenGeo, bodyMat);
    abdomenMesh.castShadow = !isSoftwareGl;
    butterflyGroup.add(abdomenMesh);

    // Rounded velvet thorax
    const thoraxGeo = new THREE.SphereGeometry(0.068, 18, 14);
    const thoraxMesh = new THREE.Mesh(thoraxGeo, bodyMat);
    thoraxMesh.scale.set(0.95, 1.85, 0.98);
    thoraxMesh.position.set(0, 0.17, 0);
    thoraxMesh.castShadow = !isSoftwareGl;
    butterflyGroup.add(thoraxMesh);

    // Small head + distinct glossy black compound eyes
    const headGeo = new THREE.SphereGeometry(0.052, 16, 16);
    const headMesh = new THREE.Mesh(headGeo, bodyMat);
    headMesh.position.set(0, 0.32, 0.015);
    butterflyGroup.add(headMesh);

    const eyeGeo = new THREE.SphereGeometry(0.025, 12, 12);
    const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
    eyeL.position.set(-0.04, 0.33, 0.032);
    const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
    eyeR.position.set(0.04, 0.33, 0.032);
    butterflyGroup.add(eyeL, eyeR);

    // Two slender clubbed butterfly antennae arching forward
    const antennaCurveL = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.02, 0.36, 0.02),
      new THREE.Vector3(-0.09, 0.5, 0.08),
      new THREE.Vector3(-0.18, 0.62, 0.16),
    ]);
    const antennaCurveR = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.02, 0.36, 0.02),
      new THREE.Vector3(0.09, 0.5, 0.08),
      new THREE.Vector3(0.18, 0.62, 0.16),
    ]);
    const antennaGeoL = new THREE.TubeGeometry(antennaCurveL, 20, 0.008, 6, false);
    const antennaGeoR = new THREE.TubeGeometry(antennaCurveR, 20, 0.008, 6, false);
    butterflyGroup.add(new THREE.Mesh(antennaGeoL, bodyMat));
    butterflyGroup.add(new THREE.Mesh(antennaGeoR, bodyMat));

    const tipGeo = new THREE.SphereGeometry(0.018, 10, 10);
    const tipL = new THREE.Mesh(tipGeo, bodyMat);
    tipL.scale.set(0.85, 1.35, 0.85);
    tipL.position.set(-0.18, 0.62, 0.16);
    const tipR = new THREE.Mesh(tipGeo, bodyMat);
    tipR.scale.set(0.85, 1.35, 0.85);
    tipR.position.set(0.18, 0.62, 0.16);
    butterflyGroup.add(tipL, tipR);

    disposables.push(
      abdomenGeo,
      thoraxGeo,
      headGeo,
      eyeGeo,
      antennaGeoL,
      antennaGeoR,
      tipGeo
    );

    // Left & Right Symmetrical Realistic Wing Pairs emerging straight from the thorax
    const forewingGeo = buildWingGeometry(true);
    const hindwingGeo = buildWingGeometry(false);
    disposables.push(forewingGeo, hindwingGeo);

    // Right wing pair (+X)
    const wingPivotR = new THREE.Group();
    wingPivotR.position.set(0.04, 0.19, 0.0);
    butterflyGroup.add(wingPivotR);

    const forewingR = new THREE.Mesh(forewingGeo, forewingMat);
    forewingR.position.set(0, 0.03, 0.012);
    forewingR.castShadow = !isSoftwareGl;

    const hindwingR = new THREE.Mesh(hindwingGeo, hindwingMat);
    hindwingR.position.set(0, -0.02, -0.012);
    hindwingR.castShadow = !isSoftwareGl;
    wingPivotR.add(forewingR, hindwingR);

    // Left wing pair (-X, mirrored cleanly)
    const wingPivotL = new THREE.Group();
    wingPivotL.position.set(-0.04, 0.19, 0.0);
    butterflyGroup.add(wingPivotL);

    const forewingL = new THREE.Mesh(forewingGeo, forewingMat);
    forewingL.position.set(0, 0.03, 0.012);
    forewingL.scale.x = -1;
    forewingL.castShadow = !isSoftwareGl;

    const hindwingL = new THREE.Mesh(hindwingGeo, hindwingMat);
    hindwingL.position.set(0, -0.02, -0.012);
    hindwingL.scale.x = -1;
    hindwingL.castShadow = !isSoftwareGl;
    wingPivotL.add(forewingL, hindwingL);

    // Anchor node at tail tip of butterfly abdomen where rope ties on
    const tailAnchor = new THREE.Object3D();
    tailAnchor.position.set(0, -0.4, 0);
    butterflyGroup.add(tailAnchor);

    // --- 5. Taut Dynamic Straining Tether Rope ---
    const tetherGeo = new THREE.CylinderGeometry(0.0115, 0.0115, 1, 8, 1);
    const tetherMesh = new THREE.Mesh(tetherGeo, ropeMat);
    tetherMesh.castShadow = !isSoftwareGl;
    stageGroup.add(tetherMesh);
    disposables.push(tetherGeo);

    // Small dark charcoal twine wrap where rope ties onto the butterfly abdomen
    const tieWrapGeo = new THREE.TorusGeometry(0.046, 0.011, 8, 20);
    const tieWrapMesh = new THREE.Mesh(tieWrapGeo, ropeMat);
    tieWrapMesh.position.set(0, -0.26, 0);
    tieWrapMesh.rotation.x = Math.PI / 2;
    butterflyGroup.add(tieWrapMesh);
    disposables.push(tieWrapGeo);

    // --- 6. Subtle Graphite Dust Motes Puffing Near Stone Base ---
    const dustCount = 14;
    const dustGeo = new THREE.SphereGeometry(0.024, 6, 6);
    const dustMat = new THREE.MeshBasicMaterial({
      color: 0x3b4252,
      transparent: true,
      opacity: 0.34,
    });
    const dustMesh = new THREE.InstancedMesh(dustGeo, dustMat, dustCount);
    dustMesh.frustumCulled = false;
    stageGroup.add(dustMesh);
    disposables.push(dustGeo, dustMat);

    const dustDummy = new THREE.Object3D();
    const dustRand = seededRandom(8842);
    const dustSeeds = Array.from({ length: dustCount }, () => ({
      angle: dustRand() * Math.PI * 2,
      radius: 0.72 + dustRand() * 0.65,
      speed: 0.35 + dustRand() * 0.45,
      phase: dustRand() * Math.PI * 2,
      size: 0.45 + dustRand() * 0.8,
    }));

    const updateTether = () => {
      stageGroup.updateMatrixWorld(true);
      knotAnchor.getWorldPosition(_knotWorld);
      tailAnchor.getWorldPosition(_tailWorld);

      // Convert world positions into stageGroup local space so parallax stays seamless
      stageGroup.worldToLocal(_knotWorld);
      stageGroup.worldToLocal(_tailWorld);

      _ropeVec.subVectors(_tailWorld, _knotWorld);
      const len = Math.max(_ropeVec.length(), 0.001);
      _ropeMid.addVectors(_knotWorld, _tailWorld).multiplyScalar(0.5);

      tetherMesh.position.copy(_ropeMid);
      _ropeVec.normalize();
      _ropeQuat.setFromUnitVectors(_up, _ropeVec);
      tetherMesh.quaternion.copy(_ropeQuat);
      tetherMesh.scale.set(1, len, 1);
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let targetTiltX = 0;
    let targetTiltY = 0;
    let currentTiltX = 0;
    let currentTiltY = 0;

    const handlePointerMove = (event: PointerEvent) => {
      if (prefersReducedMotion) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      targetTiltY = nx * 0.2;
      targetTiltX = ny * 0.08;
    };

    const handlePointerLeave = () => {
      targetTiltX = 0;
      targetTiltY = 0;
    };

    container.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    const clock = new THREE.Clock();
    let elapsed = 0;

    const renderStaticPose = () => {
      stageGroup.rotation.set(0, 0, 0);
      butterflyGroup.position.copy(butterflyBasePos);
      butterflyGroup.rotation.set(0.18, -0.38, -0.58);
      wingPivotR.rotation.set(0, 0.52, 0);
      wingPivotL.rotation.set(0, -0.52, 0);
      stoneGroup.position.copy(stoneBasePos);
      stoneGroup.rotation.set(0, 0, 0);
      for (let i = 0; i < dustCount; i++) {
        dustDummy.position.set(0, -10, 0);
        dustDummy.scale.setScalar(0);
        dustDummy.updateMatrix();
        dustMesh.setMatrixAt(i, dustDummy.matrix);
      }
      dustMesh.instanceMatrix.needsUpdate = true;
      updateTether();
      renderer.render(scene, camera);
    };

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        if (!sync) {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      if (prefersReducedMotion) {
        renderStaticPose();
        return;
      }

      const delta = Math.min(clock.getDelta(), 0.05);
      elapsed += delta;

      currentTiltX = THREE.MathUtils.damp(currentTiltX, targetTiltX, 3.2, delta);
      currentTiltY = THREE.MathUtils.damp(currentTiltY, targetTiltY, 3.2, delta);
      stageGroup.rotation.x = currentTiltX;
      stageGroup.rotation.y = currentTiltY;

      // Story cycle: determined heave-pull rhythm (~2.8s per effort cycle)
      const effortPhase = (elapsed % 2.8) / 2.8;
      // Smooth rise during straining surge (0.0 -> 0.58), heavy slight settle (0.58 -> 1.0)
      const surge =
        effortPhase < 0.58
          ? Math.sin((effortPhase / 0.58) * Math.PI * 0.5)
          : Math.cos(((effortPhase - 0.58) / 0.42) * Math.PI * 0.5);

      // Livelier natural butterfly wingbeats during the surge phase
      const flapSpeed = 10.5 + surge * 5.2;
      const flapWave = Math.sin(elapsed * flapSpeed);
      const wingAngle = 0.65 + flapWave * (0.58 + surge * 0.14);
      wingPivotR.rotation.y = wingAngle;
      wingPivotL.rotation.y = -wingAngle;

      // Butterfly leans forward and climbs slightly on every straining surge, never giving up
      const bob = Math.sin(elapsed * flapSpeed - 0.7) * 0.04;
      butterflyGroup.position.set(
        butterflyBasePos.x + surge * 0.14,
        butterflyBasePos.y + surge * 0.13 + bob,
        butterflyBasePos.z + Math.sin(elapsed * 0.9) * 0.04
      );
      butterflyGroup.rotation.set(
        0.18 + Math.sin(elapsed * 1.4) * 0.04,
        -0.38 + Math.cos(elapsed * 0.85) * 0.08,
        -0.58 - surge * 0.12
      );

      // Heavy stone shudders, inches forward slightly, and tips slightly under taut strain
      const tremor = surge > 0.35 ? Math.sin(elapsed * 32) * 0.008 * surge : 0;
      const stoneLift = Math.pow(surge, 2.1) * 0.055;
      const stoneInch = surge * 0.08;
      stoneGroup.position.set(
        stoneBasePos.x + stoneInch + tremor,
        stoneBasePos.y + stoneLift,
        stoneBasePos.z
      );
      stoneGroup.rotation.set(
        0,
        0,
        -Math.pow(surge, 1.8) * 0.065 + tremor * 0.5
      );

      // Ground shadow shifts gently with stone struggle
      shadowMesh.position.x = -0.56 + stoneInch * 0.8;
      shadowMesh.scale.setScalar(1 - stoneLift * 0.65);

      // Update live taut tether rope straight between knot and butterfly abdomen
      updateTether();

      // Tiny subtle graphite dust puffs swirling near the stone base
      for (let i = 0; i < dustCount; i++) {
        const d = dustSeeds[i];
        const t = (elapsed * d.speed + d.phase) % 1;
        const px = stoneBasePos.x + stoneInch + Math.cos(d.angle) * d.radius * (0.75 + t * 0.45);
        const py = -1.36 + t * (0.28 + surge * 0.18);
        const pz = Math.sin(d.angle) * d.radius * 0.6;
        const s = d.size * Math.sin(t * Math.PI) * (0.55 + surge * 0.65);
        dustDummy.position.set(px, py, pz);
        dustDummy.scale.setScalar(Math.max(s, 0.001));
        dustDummy.updateMatrix();
        dustMesh.setMatrixAt(i, dustDummy.matrix);
      }
      dustMesh.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const handleMotionPreferenceChange = (event: MediaQueryListEvent) => {
      prefersReducedMotion = event.matches;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      if (prefersReducedMotion) {
        renderStaticPose();
      } else {
        clock.getDelta();
        frameId = requestAnimationFrame(tick);
      }
    };
    reducedMotionQuery.addEventListener('change', handleMotionPreferenceChange);

    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed) return;
      const entry = entries[0];
      if (!entry) return;
      const nextWidth = Math.max(Math.floor(entry.contentRect.width), 200);
      const nextHeight = Math.max(Math.floor(entry.contentRect.height), 220);
      camera.aspect = nextWidth / nextHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(nextWidth, nextHeight, false);
      if (prefersReducedMotion) {
        renderStaticPose();
      }
    });
    resizeObserver.observe(container);

    if (prefersReducedMotion) {
      renderStaticPose();
    } else {
      tick();
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      reducedMotionQuery.removeEventListener('change', handleMotionPreferenceChange);
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);

      disposables.forEach((item) => item.dispose());
      if (envTexture) envTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div
        role="img"
        aria-label="Illustration of a butterfly pulling a heavy stone tied to itself by a rope"
        className="flex h-full min-h-[300px] w-full items-center justify-center p-4"
      >
        <img
          src="/assets/aistudio/image_62a1de36.png"
          alt="Pencil drawing of a butterfly pulling a heavy stone tied to itself"
          referrerPolicy="no-referrer"
          className="max-h-[420px] w-auto rounded-2xl border border-[#111318]/18 shadow-[0_14px_34px_rgba(17,19,24,0.14)]"
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full min-h-[320px] sm:min-h-[400px] lg:min-h-[480px]"
    />
  );
}
