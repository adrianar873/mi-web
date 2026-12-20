import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

type Vec3 = [number, number, number];

export type SceneController = {
  setPaused: (paused: boolean) => void;
  dispose: () => void;
};

export function buildScene(canvas: HTMLCanvasElement, wrap: HTMLElement): SceneController {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
  const target = new THREE.Vector3(0, 1.2, 0);
  const startPos = new THREE.Vector3(28, 34, 28);
  const endPos = new THREE.Vector3(20, 15, 20);
  camera.position.copy(startPos);

  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(target);
  Object.assign(controls, {
    enableZoom: false,
    enablePan: false,
    enableDamping: true,
    autoRotate: !reduceMotion,
    autoRotateSpeed: 0.9,
    minPolarAngle: 0.5,
    maxPolarAngle: 1.35,
  });

  scene.add(new THREE.HemisphereLight(0x8fa6d8, 0x1a2033, 1.1));
  const moon = new THREE.DirectionalLight(0xd6e0ff, 1.6);
  moon.position.set(12, 18, 6);
  moon.castShadow = true;
  moon.shadow.mapSize.set(1024, 1024);
  Object.assign(moon.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12 });
  scene.add(moon);

  const pointLight = (color: number, intensity: number, distance: number, x: number, y: number, z: number) => {
    const light = new THREE.PointLight(color, intensity, distance, 1.6);
    light.position.set(x, y, z);
    scene.add(light);
    return light;
  };
  const screenLight = pointLight(0x9cc4ff, 10, 9, -3, 2.8, -2.6);
  const rackLight = pointLight(0x3ccb73, 4, 5, 1, 3, -3.5);

  const buckets = new Map<string, [number, number, number, Vec3][]>();
  const vox = (x: number, y: number, z: number, color: string, size: Vec3 = [1, 1, 1]) => {
    if (!buckets.has(color)) buckets.set(color, []);
    buckets.get(color)!.push([x, y, z, size]);
  };
  const box = new THREE.BoxGeometry(1, 1, 1);
  const flush = () => {
    const matrix = new THREE.Matrix4();
    const rotation = new THREE.Quaternion();
    for (const [color, list] of buckets) {
      const mesh = new THREE.InstancedMesh(box, new THREE.MeshStandardMaterial({ color, roughness: 0.85 }), list.length);
      list.forEach(([x, y, z, size], index) => {
        mesh.setMatrixAt(index, matrix.compose(new THREE.Vector3(x, y, z), rotation, new THREE.Vector3(...size)));
      });
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
    }
    buckets.clear();
  };
  const glowBox = (w: number, h: number, d: number, color: number, intensity = 2) =>
    new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity }));
  const cable = (points: Vec3[], color: number, radius = 0.035) => {
    const curve = new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)), false, 'centripetal');
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, radius, 5), new THREE.MeshStandardMaterial({ color, roughness: 0.6 }));
    mesh.castShadow = true;
    scene.add(mesh);
  };

  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = <T,>(items: T[]): T => items[Math.floor(rnd() * items.length)];

  const isConcrete = (x: number, z: number) => x + z < -1;
  const R = 7.2;

  const grassTiles: Vec3[] = [];
  for (let x = -8; x <= 8; x++) for (let z = -8; z <= 8; z++) {
    const d = Math.hypot(x, z);
    if (d > R + rnd() * 0.6) continue;
    const pond = Math.hypot(x - 1.5, z - 1.5) < 1.3;
    if (pond) vox(x, -0.15, z, '#2f6fb8', [1, 0.7, 1]);
    else if (isConcrete(x, z)) vox(x, 0, z, pick(['#4a4f57', '#53585f', '#44494f']));
    else {
      vox(x, 0, z, pick(['#3ccb73', '#34b866', '#43d27b', '#2fae62']));
      grassTiles.push([x, z, d]);
    }
    if (d < R - 0.8) vox(x, -1, z, '#6b4a35');
    if (d < R - 2.6) vox(x, -2, z, '#5a3d2b');
    if (d < R - 4.4) vox(x, -3, z, '#4a3223');
  }
  for (let i = -6; i <= 5; i++) if (rnd() < 0.5) vox(i, 0.55, -1 - i - 0.5, '#43d27b', [0.2, 0.15, 0.2]);

  const deskTop = '#d8d4cc';
  vox(-3, 1.4, -4.2, deskTop, [4.4, 0.15, 1.4]);
  vox(-5.2, 1.4, -2.2, deskTop, [1.4, 0.15, 3]);
  for (const [x, z] of [[-1, -4.7], [-1, -3.7], [-5.7, -0.9], [-4.7, -0.9], [-5.7, -4.7]]) vox(x, 0.9, z, '#8c8a86', [0.15, 0.85, 0.15]);
  for (let i = 0; i < 14; i++) vox(-5 + rnd() * 4, 1.49, -4.6 + rnd() * 0.9, pick(['#ff6b6b', '#ffd23f', '#6495ed', '#7cf0a0', '#ffffff']), [0.25, 0.02, 0.2]);
  vox(-4.6, 1.65, -3.7, '#e0b030', [0.18, 0.35, 0.18]);

  const deskLeds: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>[] = [];
  const blinker = (x: number, y: number, z: number, color: number) => {
    const led = glowBox(0.06, 0.06, 0.04, color, 3);
    led.position.set(x, y, z);
    led.userData = { phase: rnd() * 10, speed: 2 + rnd() * 6 };
    scene.add(led);
    deskLeds.push(led);
  };

  const raspberryPi = (x: number, z: number, rot = 0) => {
    const dx = Math.cos(rot) * 0.18;
    const dz = Math.sin(rot) * 0.18;
    vox(x, 1.5, z, '#1f9a6e', [0.55, 0.04, 0.38]);
    vox(x + dx, 1.56, z + dz, '#c0c8d8', [0.18, 0.1, 0.3]);
    vox(x - dx * 0.6, 1.54, z - dz * 0.6, '#2a2f38', [0.14, 0.05, 0.14]);
    blinker(x - 0.2, 1.55, z + 0.12, 0xff3b3b);
  };
  raspberryPi(-1.8, -4.25);
  raspberryPi(-1.85, -3.75, 0.4);

  vox(-5.2, 2.0, -3.0, '#141a26', [0.75, 1.05, 0.65]);
  for (let i = 0; i < 3; i++) {
    const y = 1.68 + i * 0.3;
    vox(-4.84, y, -3.0, '#2b3956', [0.04, 0.22, 0.6]);
    vox(-5.15, y, -3.0, '#1f9a6e', [0.5, 0.03, 0.5]);
    blinker(-4.81, y + 0.05, -3.2, 0x3ccb73);
    blinker(-4.81, y + 0.05, -3.08, i === 1 ? 0xffd23f : 0x2cb5a6);
  }
  vox(-5.2, 2.56, -3.0, '#2a3754', [0.85, 0.08, 0.75]);
  cable([[-4.85, 1.8, -2.7], [-4.6, 1.5, -2.3], [-4.9, 1.49, -1.9]], 0x6495ed, 0.025);

  const printer = new THREE.Group();
  printer.position.set(-5.2, 1.48, -1.4);
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x2a2f38, roughness: 0.5 });
  const part = (w: number, h: number, d: number, x: number, y: number, z: number, material: THREE.Material = frameMat) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    printer.add(mesh);
    return mesh;
  };
  part(0.95, 0.1, 0.95, 0, 0.05, 0);
  part(0.08, 1.0, 0.08, 0, 0.55, -0.42);
  part(0.08, 1.0, 0.08, 0, 0.55, 0.42);
  part(0.08, 0.08, 0.92, 0, 1.05, 0);
  part(0.7, 0.04, 0.7, 0.05, 0.14, 0, new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.3 }));
  const gantry = part(0.06, 0.06, 0.84, 0, 0.5, 0);
  const head = part(0.16, 0.16, 0.14, 0.05, 0.5, 0, new THREE.MeshStandardMaterial({ color: 0xff8a3c }));
  const nozzleGlow = glowBox(0.04, 0.05, 0.04, 0xff5a2a, 2);
  nozzleGlow.position.set(0, -0.1, 0);
  head.add(nozzleGlow);
  const print = part(0.26, 0.01, 0.26, 0.08, 0.16, 0, new THREE.MeshStandardMaterial({ color: 0x3ccb73 }));
  part(0.18, 0.18, 0.05, -0.15, 0.95, -0.47, new THREE.MeshStandardMaterial({ color: 0x9558c6 }));
  scene.add(printer);

  type Screen = {
    ctx: CanvasRenderingContext2D;
    texture: THREE.CanvasTexture;
    w: number;
    h: number;
    kind: 'blueprint' | 'terminal';
    offset: number;
  };
  const screens: Screen[] = [];
  const makeScreen = (w: number, h: number, x: number, y: number, z: number, rotY: number, kind: Screen['kind']) => {
    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = 160;
    screenCanvas.height = Math.round(160 * (h / w));
    const texture = new THREE.CanvasTexture(screenCanvas);
    texture.magFilter = THREE.NearestFilter;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.12), new THREE.MeshStandardMaterial({ color: 0x1b2436 }));
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: texture }));
    face.position.z = 0.065;
    const group = new THREE.Group();
    group.add(frame, face);
    group.position.set(x, y, z);
    group.rotation.y = rotY;
    frame.castShadow = true;
    scene.add(group);
    screens.push({
      ctx: screenCanvas.getContext('2d')!,
      texture,
      w: screenCanvas.width,
      h: screenCanvas.height,
      kind,
      offset: Math.floor(rnd() * 20),
    });
  };
  makeScreen(1.6, 1.0, -4.0, 2.25, -4.6, 0.12, 'blueprint');
  makeScreen(1.6, 1.0, -2.2, 2.25, -4.6, -0.12, 'terminal');
  for (const [x, z] of [[-4.0, -4.7], [-2.2, -4.7]]) vox(x, 1.6, z, '#1b2436', [0.15, 0.3, 0.15]);

  vox(-3.1, 1.52, -3.75, '#2a2f38', [1.1, 0.08, 0.35]);
  const keyboard = glowBox(1.0, 0.03, 0.28, 0x7cf0a0, 1.2);
  keyboard.position.set(-3.1, 1.57, -3.75);
  scene.add(keyboard);

  const me = new THREE.Group();
  me.position.set(-2.9, 1.08, -2.6);
  me.rotation.y = -0.55;
  const mat = (color: number) => new THREE.MeshStandardMaterial({ color, roughness: 0.9 });
  const add = (w: number, h: number, d: number, x: number, y: number, z: number, material: THREE.Material) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    me.add(mesh);
    return mesh;
  };
  const HOOD = mat(0x2e2724);
  const HOOD_RIM = mat(0x3d3430);
  const POCKET = mat(0x26201d);
  const PANTS = mat(0x3a3f4a);
  const SHOES = mat(0x15161a);
  const SKIN = mat(0xe9b896);
  const CHAIR = mat(0x1c1f26);
  const METAL = mat(0x2a2f38);

  add(0.9, 0.12, 0.9, 0, -0.06, 0, CHAIR);
  add(0.12, 0.46, 0.12, 0, -0.35, 0, METAL);
  add(0.8, 0.08, 0.12, 0, -0.54, 0, METAL);
  add(0.12, 0.08, 0.8, 0, -0.54, 0, METAL);
  add(0.9, 1.0, 0.12, 0, 0.55, 0.45, CHAIR);

  add(0.7, 0.22, 0.6, 0, 0.11, -0.2, PANTS);
  add(0.28, 0.5, 0.22, -0.18, -0.25, -0.48, PANTS);
  add(0.28, 0.5, 0.22, 0.18, -0.25, -0.48, PANTS);
  add(0.3, 0.1, 0.36, -0.18, -0.53, -0.56, SHOES);
  add(0.3, 0.1, 0.36, 0.18, -0.53, -0.56, SHOES);

  add(0.8, 0.8, 0.5, 0, 0.6, 0.08, HOOD);
  add(0.5, 0.2, 0.02, 0, 0.4, -0.18, POCKET);
  add(0.03, 0.22, 0.02, -0.09, 0.86, -0.18, mat(0xd8d4cc));
  add(0.03, 0.22, 0.02, 0.09, 0.86, -0.18, mat(0xd8d4cc));
  add(0.05, 0.05, 0.02, -0.09, 0.98, -0.19, mat(0x9aa2ad));
  add(0.05, 0.05, 0.02, 0.09, 0.98, -0.19, mat(0x9aa2ad));

  for (const side of [-1, 1]) {
    add(0.2, 0.42, 0.22, side * 0.5, 0.78, 0.05, HOOD);
    add(0.18, 0.18, 0.5, side * 0.46, 0.55, -0.25, HOOD);
    add(0.14, 0.12, 0.14, side * 0.44, 0.55, -0.56, SKIN);
  }

  add(0.66, 0.62, 0.6, 0, 1.3, 0.12, HOOD);
  add(0.5, 0.1, 0.5, 0, 1.64, 0.14, HOOD);
  add(0.6, 0.08, 0.05, 0, 1.56, -0.19, HOOD_RIM);
  add(0.08, 0.56, 0.05, -0.27, 1.3, -0.19, HOOD_RIM);
  add(0.08, 0.56, 0.05, 0.27, 1.3, -0.19, HOOD_RIM);
  add(0.44, 0.44, 0.4, 0, 1.28, 0.0, SKIN);
  const facePixels = [
    'HHHHHHH',
    'SSSSSSS',
    'EESSSEE',
    'WPSSSPW',
    'SSSNSSS',
    'BBMMMBB',
    'BBBBBBB',
  ];
  const faceColors: Record<string, number> = { H: 0x2b201b, S: 0xf0c39f, E: 0x2b201b, W: 0xffffff, P: 0x4a2a18, N: 0xd29a76, M: 0xc7786a, B: 0xc79c80 };
  const faceMaterials: Record<string, THREE.MeshStandardMaterial> = {};
  for (const [key, color] of Object.entries(faceColors)) {
    faceMaterials[key] = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.3, roughness: 1 });
  }
  const px = 0.064;
  facePixels.forEach((row, rowIndex) => [...row].forEach((char, colIndex) => {
    const depth = char === 'N' ? 0.09 : 0.03;
    add(px, px, depth, (colIndex - 3) * px, 1.28 + (3 - rowIndex) * px, -0.2 - depth / 2, faceMaterials[char]);
  }));
  scene.add(me);

  for (let y = 1; y <= 5; y++) for (const x of [0.5, 1.5]) vox(x, y, -4.2, '#1b2436');
  for (let y = 1; y <= 5; y++) vox(1, y, -3.67, '#2b3956', [1.8, 0.7, 0.08]);
  vox(1, 5.6, -4.2, '#2a3754', [2.2, 0.2, 1.2]);

  vox(-1.2, 1.98, -4.35, '#20242c', [0.55, 1.0, 1.0]);
  vox(-1.2, 1.98, -3.84, '#0f141d', [0.5, 0.92, 0.03]);
  vox(-1.2, 2.49, -4.35, '#2a2f38', [0.5, 0.02, 0.9]);
  flush();
  const fans = [0x7cf0a0, 0x9558c6].map((color, index) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.16, 0.025, 6, 16),
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 2 }),
    );
    ring.position.set(-1.2, 2.12 - index * 0.4, -3.81);
    scene.add(ring);
    return ring;
  });
  const powerLed = glowBox(0.05, 0.05, 0.02, 0x6495ed, 3);
  powerLed.position.set(-1.2, 2.42, -3.81);
  scene.add(powerLed);

  flush();

  const leds: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>[] = [];
  const ledColors = [0x3ccb73, 0x7cf0a0, 0x2cb5a6, 0xff6b6b];
  for (let y = 1; y <= 5; y++) for (let i = 0; i < 5; i++) {
    const led = glowBox(0.1, 0.1, 0.05, ledColors[(y + i) % 4]);
    led.position.set(0.35 + i * 0.22, y + 0.15, -3.6);
    led.userData = { phase: rnd() * 10, speed: 1 + rnd() * 5 };
    scene.add(led);
    leds.push(led);
  }

  cable([[-1.2, 1.7, -4.9], [-1.2, 1.2, -5.0], [-1.1, 0.56, -5.0], [-0.2, 0.54, -4.85], [0.35, 0.56, -4.75], [0.45, 0.9, -4.72]], 0x111318, 0.035);
  cable([[-1.1, 1.7, -4.9], [-1.1, 1.2, -4.96], [-1.0, 0.56, -4.95], [-0.2, 0.6, -4.8], [0.35, 0.62, -4.7], [0.5, 1.0, -4.72]], 0x6495ed, 0.03);
  cable([[0.6, 1.0, -3.6], [0.5, 0.55, -3.4], [-0.3, 0.54, -3.45], [-0.95, 0.56, -3.6], [-0.95, 1.0, -3.62], [-0.95, 1.46, -3.64]], 0xc8352b, 0.03);
  cable([[0.75, 1.0, -3.6], [0.65, 0.55, -3.35], [-0.3, 0.6, -3.38], [-1.0, 0.6, -3.55], [-1.02, 1.0, -3.58], [-1.02, 1.46, -3.6]], 0x111318, 0.03);
  cable([[-2.2, 1.75, -4.75], [-1.9, 1.52, -4.82], [-1.5, 1.52, -4.82]], 0x111318, 0.025);
  cable([[-4.0, 1.75, -4.75], [-3.2, 1.52, -4.86], [-1.5, 1.52, -4.86]], 0x111318, 0.025);
  cable([[-2.55, 1.52, -3.75], [-2.0, 1.5, -3.95], [-1.5, 1.52, -4.0]], 0xd8d4cc, 0.02);

  const fir = (x: number, z: number, height: number) => {
    const s = 0.5;
    vox(x, 1, z, '#5a3d2b', [0.5, 1, 0.5]);
    const layers = Math.round(height / s);
    for (let i = 0; i < layers; i++) {
      const y = 1.5 + i * s + s / 2;
      const tier = i % 3;
      const base = Math.round((1 - i / layers) * 3);
      const radius = Math.max(0, base - tier);
      for (let dx = -radius; dx <= radius; dx++) for (let dz = -radius; dz <= radius; dz++)
        if (Math.abs(dx) + Math.abs(dz) <= radius)
          vox(x + dx * s, y, z + dz * s, (dx + dz + i) % 3 ? '#1f7a4a' : '#26905a', [s, s, s]);
    }
    vox(x, 1.5 + layers * s + 0.2, z, '#2fa75e', [0.3, 0.4, 0.3]);
  };
  fir(5.5, -1.5, 5);
  fir(4.5, 1.2, 3.5);
  fir(1.2, 5.6, 4.5);
  fir(-1.8, 5.2, 3);
  fir(5.2, 4.0, 2.5);

  const treeX = 4.2;
  const treeZ = -4.4;
  for (let y = 1; y <= 3; y++) vox(treeX, y, treeZ, '#6b4a35');
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) for (let y = 4; y <= 5; y++)
    if (!(y === 5 && Math.abs(dx) + Math.abs(dz) === 2)) vox(treeX + dx, y, treeZ + dz, y === 5 ? '#43d27b' : '#2fa75e');

  for (const [x, z] of [[3.2, 0.5], [0, 2.6], [2.8, 2.9]]) vox(x, 0.8, z, '#2b9a58', [0.9, 0.6, 0.9]);

  const flowerColors = ['#ff7eb6', '#ffd23f', '#ffffff', '#b388ff', '#ff5c5c', '#7ad7ff'];
  let flowers = 0;
  for (const [x, z, d] of grassTiles) {
    if (flowers > 46 || d > R - 0.6 || Math.hypot(x - 1.5, z - 1.5) < 1.6) continue;
    if (rnd() < 0.45) {
      const fx = x + (rnd() - 0.5) * 0.6;
      const fz = z + (rnd() - 0.5) * 0.6;
      const h = 0.25 + rnd() * 0.25;
      vox(fx, 0.5 + h / 2, fz, '#2e8f4f', [0.06, h, 0.06]);
      vox(fx, 0.55 + h, fz, pick(flowerColors), [0.2, 0.14, 0.2]);
      vox(fx, 0.63 + h, fz, '#ffd23f', [0.08, 0.04, 0.08]);
      flowers++;
    } else if (rnd() < 0.35) {
      vox(x + (rnd() - 0.5) * 0.5, 0.62, z + (rnd() - 0.5) * 0.5, '#4fdc86', [0.1, 0.25, 0.1]);
    }
  }
  flush();

  const wingColors = [0xff7eb6, 0xffd23f, 0x7ad7ff, 0xb388ff, 0xffffff, 0xff8a3c];
  const butterflies = Array.from({ length: 7 }, (_, index) => {
    const group = new THREE.Group();
    const wingColor = wingColors[index % wingColors.length];
    const wingMat = new THREE.MeshStandardMaterial({ color: wingColor, side: THREE.DoubleSide, emissive: wingColor, emissiveIntensity: 0.25 });
    const wingGeo = new THREE.PlaneGeometry(0.42, 0.34);
    wingGeo.translate(0.21, 0, 0);
    const left = new THREE.Mesh(wingGeo, wingMat);
    const right = new THREE.Mesh(wingGeo, wingMat);
    left.rotation.x = -Math.PI / 2;
    right.rotation.x = -Math.PI / 2;
    right.scale.x = -1;
    const pivotL = new THREE.Group();
    const pivotR = new THREE.Group();
    pivotL.add(left);
    pivotR.add(right);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.22), new THREE.MeshStandardMaterial({ color: 0x1a1210 }));
    group.add(pivotL, pivotR, body);
    scene.add(group);
    return { group, pivotL, pivotR, cx: 1 + rnd() * 3, cz: 1 + rnd() * 3, r: 1 + rnd() * 2, speed: 0.3 + rnd() * 0.4, phase: rnd() * 10, h: 1 + rnd() * 1.5 };
  });

  const fireflies = Array.from({ length: 18 }, () => {
    const mesh = glowBox(0.07, 0.07, 0.07, 0xfff08a, 3);
    scene.add(mesh);
    return { mesh, x: -1 + rnd() * 7, z: -1 + rnd() * 7, phase: rnd() * 10 };
  });

  const drone = new THREE.Group();
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1b2436, roughness: 0.5 });
  const droneBody = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.22, 0.7), new THREE.MeshStandardMaterial({ color: 0x9558c6 }));
  droneBody.castShadow = true;
  drone.add(droneBody);
  const rotors: THREE.Mesh[] = [];
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.07, 0.09), darkMat);
    arm.position.set(x * 0.35, 0, z * 0.35);
    arm.rotation.y = x * z > 0 ? -Math.PI / 4 : Math.PI / 4;
    drone.add(arm);
    const rotor = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.03, 0.09), new THREE.MeshStandardMaterial({ color: 0xeef3ff }));
    rotor.position.set(x * 0.57, 0.1, z * 0.57);
    drone.add(rotor);
    rotors.push(rotor);
  }
  const droneEye = glowBox(0.14, 0.09, 0.05, 0x7cf0a0);
  droneEye.position.set(0, 0, 0.37);
  drone.add(droneEye);
  scene.add(drone);

  const termLines = ['$ docker ps', 'web1   up 3d', 'web2   up 3d', 'web3   up 3d', '$ ping pi5', '64 bytes ok', '$ ansible all -m ping', 'pi5 | SUCCESS', '$ trivy image nginx', '0 CRITICAL', '$ ssh garden', 'welcome back'];
  let tick = 0;
  const drawScreens = () => {
    for (const screen of screens) {
      const { ctx, w, h } = screen;
      if (screen.kind === 'blueprint') {
        ctx.fillStyle = '#cfe0ff';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.strokeRect(6, 6, w - 12, h - 12);
        ctx.fillStyle = '#4a6fb5';
        let r = screen.offset + tick;
        for (let i = 0; i < 26; i++) {
          r = (r * 9301 + 49297) % 233280;
          const x = 10 + (r % (w - 30));
          const y = 10 + ((r >> 3) % (h - 24));
          ctx.fillRect(x, y, 4 + (r % 18), 2);
        }
        ctx.fillRect(w - 40, h - 26, 28, 14);
      } else {
        ctx.fillStyle = '#0b1322';
        ctx.fillRect(0, 0, w, h);
        ctx.font = '11px monospace';
        for (let i = 0; i < 7; i++) {
          const line = termLines[(tick + i + screen.offset) % termLines.length];
          ctx.fillStyle = line.startsWith('$') ? '#7cf0a0' : '#a9bad9';
          ctx.fillText(line, 6, 14 + i * 13);
        }
      }
      screen.texture.needsUpdate = true;
    }
  };
  drawScreens();
  const advanceScreens = () => {
    tick++;
    drawScreens();
  };
  let screenTimer = window.setInterval(advanceScreens, 800);
  let paused = false;

  const resize = () => {
    const w = wrap.clientWidth;
    const h = wrap.clientHeight;
    renderer.setSize(w, h, false);
    const size = w < 500 ? 10 : 8.2;
    const aspect = w / h;
    Object.assign(camera, { left: -size * aspect, right: size * aspect, top: size, bottom: -size });
    camera.updateProjectionMatrix();
    if (paused) renderer.render(scene, camera);
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(wrap);
  resize();

  let elapsed = 0;
  let lastFrame = performance.now();
  const ease = (t: number) => 1 - Math.pow(1 - t, 3);
  let intro = reduceMotion ? 1 : 0;
  if (reduceMotion) {
    camera.position.copy(endPos);
    camera.lookAt(target);
  }

  const renderFrame = () => {
    const now = performance.now();
    elapsed += (now - lastFrame) / 1000;
    lastFrame = now;
    const t = elapsed;
    if (intro < 1) {
      intro = Math.min(1, t / 1.8);
      camera.position.lerpVectors(startPos, endPos, ease(intro));
      camera.lookAt(target);
    } else {
      controls.update();
    }

    leds.forEach((led) => {
      led.material.emissiveIntensity = Math.sin(t * led.userData.speed + led.userData.phase) > 0.2 ? 2.4 : 0.15;
    });
    screenLight.intensity = 9 + Math.sin(t * 7) * 0.6 + (Math.random() < 0.02 ? -4 : 0);
    rackLight.intensity = 3.5 + Math.sin(t * 2.5) * 0.8;
    fans.forEach((fan, index) => {
      fan.rotation.z = t * (4 + index);
    });
    powerLed.material.emissiveIntensity = 2 + Math.sin(t * 2) * 1;
    deskLeds.forEach((led) => {
      led.material.emissiveIntensity = Math.sin(t * led.userData.speed + led.userData.phase) > 0 ? 3 : 0.2;
    });

    const job = (t % 20) / 20;
    const layerY = 0.18 + job * 0.3;
    gantry.position.y = layerY + 0.12;
    head.position.set(0.08 + Math.sin(t * 5) * 0.12, layerY + 0.12, Math.cos(t * 3.1) * 0.12);
    print.scale.y = Math.max(1, job * 30);
    print.position.y = 0.16 + (job * 0.3) / 2;

    for (const butterfly of butterflies) {
      const angle = t * butterfly.speed + butterfly.phase;
      butterfly.group.position.set(
        butterfly.cx + Math.cos(angle) * butterfly.r,
        butterfly.h + Math.sin(angle * 2.3) * 0.4,
        butterfly.cz + Math.sin(angle * 1.3) * butterfly.r,
      );
      butterfly.group.rotation.y = -angle + Math.PI / 2;
      const flap = Math.sin(t * 18 + butterfly.phase) * 0.9;
      butterfly.pivotL.rotation.z = flap;
      butterfly.pivotR.rotation.z = -flap;
    }
    for (const firefly of fireflies) {
      firefly.mesh.position.set(
        firefly.x + Math.sin(t * 0.6 + firefly.phase) * 0.6,
        0.9 + Math.sin(t * 0.9 + firefly.phase * 2) * 0.5 + 0.6,
        firefly.z + Math.cos(t * 0.5 + firefly.phase) * 0.6,
      );
      firefly.mesh.material.emissiveIntensity = Math.max(0, Math.sin(t * 2 + firefly.phase)) * 3;
    }

    drone.position.set(Math.cos(t * 0.45) * 3.5, 5 + Math.sin(t * 2) * 0.25, Math.sin(t * 0.45) * 3.5);
    drone.rotation.y = -t * 0.45;
    drone.rotation.z = Math.sin(t * 0.45) * 0.08;
    rotors.forEach((rotor, index) => {
      rotor.rotation.y = t * 30 * (index % 2 ? 1 : -1);
    });

    renderer.render(scene, camera);
  };
  renderer.setAnimationLoop(renderFrame);

  const setPaused = (value: boolean) => {
    if (value === paused) return;
    paused = value;
    if (paused) {
      renderer.setAnimationLoop(null);
      clearInterval(screenTimer);
      return;
    }
    lastFrame = performance.now();
    screenTimer = window.setInterval(advanceScreens, 800);
    renderer.setAnimationLoop(renderFrame);
  };

  const dispose = () => {
    renderer.setAnimationLoop(null);
    clearInterval(screenTimer);
    resizeObserver.disconnect();
    controls.dispose();
    scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.geometry.dispose();
      const materials: THREE.Material[] = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach((material) => material.dispose());
    });
    screens.forEach((screen) => screen.texture.dispose());
    renderer.dispose();
  };

  return { setPaused, dispose };
}
