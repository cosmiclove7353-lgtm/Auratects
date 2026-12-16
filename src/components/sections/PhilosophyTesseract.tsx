"use client";

import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  resolveExistingCubeAppearance,
  type CubeFaces,
} from "@/data/philosophyCubes";

export interface TesseractProgress {
  /** Overall Philosophy scroll progress in [0, 1] */
  progress: number;
  /** Subtle mouse parallax target in [-1, 1] */
  pointerX: number;
  pointerY: number;
}

interface WordPlacement {
  text: string;
  serif?: boolean;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number];
  baseOpacity: number;
}

const UNIT = 4.6;
const COLOR_BG_LIGHT = new THREE.Color("#F4F2EC");
const COLOR_BG_DARK = new THREE.Color("#101010");
const COLOR_SLAB_LIGHT = new THREE.Color("#e6e3da");
const COLOR_SLAB_DARK = new THREE.Color("#171716");
const COLOR_EDGE_BASE_LIGHT = new THREE.Color("#524f49");
const COLOR_EDGE_BASE_DARK = new THREE.Color("#3e3d39");
const COLOR_EDGE_ACCENT_LIGHT = new THREE.Color("#1d1c1a");
const COLOR_EDGE_ACCENT_DARK = new THREE.Color("#66635b");
const COLOR_PHOTO_LIGHT_DIM = new THREE.Color("#f5f3ee");

const GRID_LINE_VERT = /* glsl */ `
  varying float vDist;
  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vDist = length(mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const GRID_LINE_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uNearOpacity;
  uniform float uDarkOpacity;
  uniform float uBoxVis;
  uniform float uDarkBlend;
  varying float vDist;

  void main() {
    // Light theme depth attenuation:
    //   0..5u   -> ~50-62% nearby opacity
    //   5..13.5 -> ~20-26% mid-distance opacity
    //   13.5..22-> ~6-10% distant opacity
    //   22..30  -> fade smoothly to 0 into pale-white background
    float nearToMid = 1.0 - smoothstep(4.5, 13.5, vDist) * 0.60;
    float midToFar  = mix(nearToMid, 0.13, smoothstep(13.0, 22.0, vDist));
    float lightFade = midToFar * (1.0 - smoothstep(22.0, 30.0, vDist));
    float lightAlpha = uNearOpacity * lightFade * uBoxVis;

    // Preserve existing dark theme fog appearance (linear 18..54)
    float darkFade = 1.0 - smoothstep(18.0, 54.0, vDist);
    float darkAlpha = uDarkOpacity * darkFade * uBoxVis;

    float alpha = mix(lightAlpha, darkAlpha, uDarkBlend);
    if (alpha < 0.003) discard;
    gl_FragColor = vec4(uColor, alpha);
    #include <colorspace_fragment>
  }
`;

function createGridLineMaterial(
  initialColor: THREE.Color,
  nearOpacity: number,
  darkOpacity: number,
  darkBlend: number
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: GRID_LINE_VERT,
    fragmentShader: GRID_LINE_FRAG,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    uniforms: {
      uColor: { value: initialColor.clone() },
      uNearOpacity: { value: nearOpacity },
      uDarkOpacity: { value: darkOpacity },
      uBoxVis: { value: 0.45 },
      uDarkBlend: { value: darkBlend },
    },
  });
}

/**
 * Words anchored strictly inside clear corridor bay sightlines along Legs 1, 2, and 3.
 * Oriented cleanly toward the approaching camera so letterforms stay crisp and readable.
 */
const WORDS: WordPlacement[] = [
  // Leg 1 (-Z straight corridor along x = -18.4, camera starts at z = +5.2)
  { text: "Perception", position: [-19.48, 0.86, -0.8], rotation: [0, 0.28, 0], scale: [2.2, 0.55], baseOpacity: 0.98 },
  { text: "Space", serif: true, position: [-17.32, -0.74, -3.6], rotation: [0, -0.28, 0], scale: [1.95, 0.5], baseOpacity: 0.98 },
  { text: "Architecture", position: [-19.46, -0.62, -6.4], rotation: [0, 0.28, 0], scale: [2.3, 0.58], baseOpacity: 0.96 },
  { text: "Proportion", position: [-17.34, 0.94, -9.0], rotation: [0, -0.28, 0], scale: [2.15, 0.54], baseOpacity: 0.96 },
  { text: "Perspective", position: [-18.4, 1.24, -11.4], rotation: [0, 0, 0], scale: [2.25, 0.56], baseOpacity: 0.94 },

  // Corner 1 + Leg 2 (+X straight transverse gallery along z = -13.8)
  { text: "Form", serif: true, position: [-13.2, 0.88, -14.9], rotation: [0, -Math.PI / 2 + 0.26, 0], scale: [1.95, 0.5], baseOpacity: 0.96 },
  { text: "Material", position: [-10.4, -0.7, -12.68], rotation: [0, -Math.PI / 2 - 0.28, 0], scale: [2.15, 0.54], baseOpacity: 0.98 },
  { text: "Rhythm", serif: true, position: [-7.6, 0.9, -14.92], rotation: [0, -Math.PI / 2 + 0.28, 0], scale: [2.05, 0.52], baseOpacity: 0.96 },
  { text: "Timber", position: [-5.0, -0.66, -12.7], rotation: [0, -Math.PI / 2 - 0.28, 0], scale: [2.0, 0.5], baseOpacity: 0.96 },
  { text: "Structure", position: [-2.4, 1.2, -13.8], rotation: [0, -Math.PI / 2, 0], scale: [2.2, 0.55], baseOpacity: 0.94 },

  // Corner 2 + Leg 3 (-Z central portal corridor along x = 0)
  { text: "Balance", position: [-1.22, 0.84, -20.2], rotation: [0, 0.28, 0], scale: [2.1, 0.52], baseOpacity: 0.98 },
  { text: "Texture", serif: true, position: [1.22, -0.74, -23.0], rotation: [0, -0.28, 0], scale: [2.05, 0.52], baseOpacity: 0.98 },
  { text: "Stone", position: [-1.24, -0.68, -25.8], rotation: [0, 0.28, 0], scale: [1.95, 0.5], baseOpacity: 0.96 },
  { text: "Light", position: [1.3, 0.86, -28.6], rotation: [0, -0.32, 0], scale: [1.9, 0.48], baseOpacity: 0.95 },
  { text: "Shadow", serif: true, position: [-1.34, 0.84, -31.2], rotation: [0, 0.34, 0], scale: [2.0, 0.5], baseOpacity: 0.94 },
  { text: "Silence", position: [1.36, -0.78, -33.6], rotation: [0, -0.36, 0], scale: [1.95, 0.48], baseOpacity: 0.9 },
  { text: "Experience", position: [-1.36, -0.78, -35.2], rotation: [0, 0.36, 0], scale: [2.1, 0.52], baseOpacity: 0.88 },
];

const WORD_SPATIAL = WORDS.map((w) => {
  const pos = new THREE.Vector3(...w.position);
  const euler = new THREE.Euler(...w.rotation);
  const facing = new THREE.Vector3(0, 0, 1).applyEuler(euler).normalize();
  return { pos, facing };
});

/** Draw a sharp, high-contrast CanvasTexture for 3D architectural typography */
function createWordTexture(
  text: string,
  serif: boolean,
  secondary: boolean,
  darkMode: boolean
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const fontFamily = serif
      ? '"Instrument Serif", Georgia, serif'
      : '"Inter Tight Variable", "Inter Tight", "Helvetica Neue", sans-serif';
    const style = serif ? "italic 400" : "500";
    ctx.font = `${style} 142px ${fontFamily}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineWidth = 15;
    ctx.strokeStyle = darkMode ? "rgba(12, 12, 11, 0.94)" : "rgba(244, 242, 236, 0.94)";
    ctx.shadowColor = darkMode ? "rgba(10, 10, 9, 0.9)" : "rgba(244, 242, 236, 0.92)";
    ctx.shadowBlur = 14;
    ctx.strokeText(text, canvas.width / 2, canvas.height / 2);
    ctx.restore();

    ctx.fillStyle = darkMode
      ? secondary
        ? "#DDD8CC"
        : "#F5F2EA"
      : secondary
      ? "#3a3834"
      : "#141412";
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** True if bay (ix, iy, iz) belongs to the camera flight chute (must remain hollow inside) */
function isTrackCell(ix: number, iy: number, iz: number): boolean {
  if (iy !== 0) return false;
  if (ix === -4 && iz >= -3 && iz <= 1) return true;
  if (iz === -3 && ix >= -4 && ix <= 0) return true;
  if (ix === 0 && iz >= -9 && iz <= -3) return true;
  return false;
}

interface CubeTransform {
  position: [number, number, number];
  scale: [number, number, number];
}

interface ImageCubeInstance {
  id: string;
  position: [number, number, number];
  scale: [number, number, number];
  faces: CubeFaces;
  tint: string;
}

function buildBoxLattice(mobile: boolean): {
  baseGeo: THREE.BufferGeometry;
  accentGeo: THREE.BufferGeometry;
  blackBoxes: CubeTransform[];
  imageCubes: ImageCubeInstance[];
} {
  const baseVerts: number[] = [];
  const accentVerts: number[] = [];
  const blackBoxes: CubeTransform[] = [];
  const imageCubes: ImageCubeInstance[] = [];

  const pushBox = (
    target: number[],
    cx: number,
    cy: number,
    cz: number,
    sx: number,
    sy: number,
    sz: number
  ) => {
    const hx = sx * 0.5;
    const hy = sy * 0.5;
    const hz = sz * 0.5;
    const x0 = cx - hx, x1 = cx + hx;
    const y0 = cy - hy, y1 = cy + hy;
    const z0 = cz - hz, z1 = cz + hz;
    target.push(
      x0, y0, z0, x1, y0, z0,
      x1, y0, z0, x1, y1, z0,
      x1, y1, z0, x0, y1, z0,
      x0, y1, z0, x0, y0, z0,

      x0, y0, z1, x1, y0, z1,
      x1, y0, z1, x1, y1, z1,
      x1, y1, z1, x0, y1, z1,
      x0, y1, z1, x0, y0, z1,

      x0, y0, z0, x0, y0, z1,
      x1, y0, z0, x1, y0, z1,
      x1, y1, z0, x1, y1, z1,
      x0, y1, z0, x0, y1, z1
    );
  };

  const ixMin = mobile ? -5 : -6;
  const ixMax = mobile ? 1 : 2;
  const iyRange = mobile ? 1 : 2;
  const izMax = 2;
  const izMin = -9;

  for (let ix = ixMin; ix <= ixMax; ix++) {
    for (let iy = -iyRange; iy <= iyRange; iy++) {
      for (let iz = izMin; iz <= izMax; iz++) {
        const distLeg1 = Math.max(Math.abs(ix + 4), Math.abs(iy)) + (iz < -4 ? -4 - iz : 0);
        const distLeg2 = Math.max(Math.abs(iz + 3), Math.abs(iy)) + (ix > 1 ? ix - 1 : ix < -5 ? -5 - ix : 0);
        const distLeg3 = Math.max(Math.abs(ix), Math.abs(iy)) + (iz > -2 ? iz + 2 : 0);
        const minDist = Math.min(distLeg1, distLeg2, distLeg3);
        if (minDist > (mobile ? 2 : 3)) continue;

        const cx = ix * UNIT;
        const cy = mobile && iy !== 0 ? iy * UNIT * 0.72 : iy * UNIT;
        const cz = iz * UNIT;
        const onTrack = isTrackCell(ix, iy, iz);
        const nearTrack = minDist === 1;

        if (onTrack) {
          pushBox(accentVerts, cx, cy, cz, UNIT, UNIT, UNIT);
          pushBox(baseVerts, cx, cy, cz, UNIT * 0.88, UNIT * 0.88, UNIT * 0.88);
          continue;
        }

        // Portrait mobile recomposition: pull flanking side bays slightly inward & enrich upper/lower rows
        let boxCx = cx;
        let boxCz = cz;
        if (mobile && nearTrack && iy === 0) {
          if (iz >= -3 && iz <= 1 && Math.abs(ix + 4) === 1) {
            boxCx = cx - Math.sign(ix + 4) * (UNIT * 0.14);
          } else if (ix >= -4 && ix <= 0 && Math.abs(iz + 3) === 1) {
            boxCz = cz - Math.sign(iz + 3) * (UNIT * 0.14);
          } else if (ix !== 0 && iz <= -3 && Math.abs(ix) === 1) {
            boxCx = cx - Math.sign(ix) * (UNIT * 0.14);
          }
        }

        // Surrounding structural bay outline + nested frames
        pushBox(nearTrack ? accentVerts : baseVerts, boxCx, cy, boxCz, UNIT, UNIT, UNIT);

        const pattern = Math.abs((ix * 7 + iy * 13 + iz * 19) % 10);
        if (pattern < 6) {
          pushBox(baseVerts, boxCx, cy, boxCz, UNIT * 0.72, UNIT * 0.72, UNIT * 0.72);
        }
        if (pattern < 3) {
          pushBox(baseVerts, boxCx, cy, boxCz, UNIT * 0.44, UNIT * 0.44, UNIT * 0.44);
        }

        const placeCube = mobile && nearTrack && iy !== 0 ? pattern % 2 === 0 : pattern % 3 === 0;
        if (placeCube) {
          const sizeRatio = mobile
            ? nearTrack && iy === 0
              ? pattern === 0
                ? 0.56
                : 0.36
              : pattern === 0
              ? 0.62
              : pattern % 4 === 0
              ? 0.46
              : 0.36
            : pattern === 0
            ? 0.72
            : 0.44;
          const boxSize = UNIT * sizeRatio;
          pushBox(accentVerts, boxCx, cy, boxCz, boxSize, boxSize, boxSize);
          const pos: [number, number, number] = [boxCx, cy, boxCz];
          const scl: [number, number, number] = [boxSize * 0.985, boxSize * 0.985, boxSize * 0.985];

          const appearance = resolveExistingCubeAppearance(ix, iy, iz, minDist, sizeRatio);
          if (appearance.mode === "image" && appearance.faces && appearance.tint) {
            imageCubes.push({
              id: `cube_${ix}_${iy}_${iz}`,
              position: pos,
              scale: scl,
              faces: appearance.faces,
              tint: appearance.tint,
            });
          } else {
            blackBoxes.push({ position: pos, scale: scl });
          }
        }
      }
    }
  }

  const baseGeo = new THREE.BufferGeometry();
  baseGeo.setAttribute("position", new THREE.Float32BufferAttribute(baseVerts, 3));

  const accentGeo = new THREE.BufferGeometry();
  accentGeo.setAttribute("position", new THREE.Float32BufferAttribute(accentVerts, 3));

  return { baseGeo, accentGeo, blackBoxes, imageCubes };
}

/**
 * Exact architectural rail path:
 * Straight Leg 1 (-Z) -> Smooth 90deg corner bend -> Straight Leg 2 (+X) -> Smooth 90deg corner bend -> Straight Leg 3 (-Z)
 */
function buildArchitecturalRail(): THREE.CurvePath<THREE.Vector3> {
  const path = new THREE.CurvePath<THREE.Vector3>();
  const R = 2.8;
  const x1 = -4 * UNIT;
  const z2 = -3 * UNIT;

  path.add(new THREE.LineCurve3(new THREE.Vector3(x1, 0, 5.2), new THREE.Vector3(x1, 0, z2 + R)));
  path.add(
    new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(x1, 0, z2 + R),
      new THREE.Vector3(x1, 0, z2),
      new THREE.Vector3(x1 + R, 0, z2)
    )
  );
  path.add(new THREE.LineCurve3(new THREE.Vector3(x1 + R, 0, z2), new THREE.Vector3(-R, 0, z2)));
  path.add(
    new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-R, 0, z2),
      new THREE.Vector3(0, 0, z2),
      new THREE.Vector3(0, 0, z2 - R)
    )
  );
  path.add(new THREE.LineCurve3(new THREE.Vector3(0, 0, z2 - R), new THREE.Vector3(0, 0, -37.1)));

  return path;
}

const RAIL = buildArchitecturalRail();
const LOOK_OFFSETS = [0.025, 0.055, 0.09, 0.13];

function mapScrollToRailU(p: number): number {
  if (p <= 0.1) {
    const t = p / 0.1;
    return 0.02 * (t * t);
  }
  const rest = (p - 0.1) / 0.9;
  return 0.02 + rest * 0.98;
}

interface MaterialEntry {
  key: string;
  url: string;
  targetTint: THREE.Color;
  mat: THREE.MeshBasicMaterial;
  loaded: boolean;
  blend: number;
}

function TesseractScene({
  stateRef,
  mobile,
  inverted,
}: {
  stateRef: React.RefObject<TesseractProgress>;
  mobile: boolean;
  inverted: boolean;
}) {
  const { camera } = useThree();
  const bgColorRef = useRef<THREE.Color>(null);
  const fogRef = useRef<THREE.Fog>(null);
  const baseLinesRef = useRef<THREE.LineSegments>(null);
  const accentLinesRef = useRef<THREE.LineSegments>(null);
  const gridShadersRef = useRef<{
    base: THREE.ShaderMaterial;
    accent: THREE.ShaderMaterial;
  } | null>(null);
  const blackMesh = useRef<THREE.InstancedMesh>(null);
  const blackMat = useRef<THREE.MeshBasicMaterial>(null);
  const portalMat = useRef<THREE.MeshBasicMaterial>(null);
  const portalTexRef = useRef<THREE.Texture | null>(null);

  const wordLightMats = useRef<Array<THREE.MeshBasicMaterial | null>>([]);
  const wordDarkMats = useRef<Array<THREE.MeshBasicMaterial | null>>([]);
  const imageMeshRefs = useRef<Record<string, THREE.Mesh | null>>({});
  const materialPoolRef = useRef<{
    entries: MaterialEntry[];
    byKey: Map<string, MaterialEntry>;
    textures: Map<string, THREE.Texture>;
  }>({
    entries: [],
    byKey: new Map(),
    textures: new Map(),
  });

  const targetInvertRef = useRef(inverted ? 1 : 0);
  const themeBlend = useRef(inverted ? 1 : 0);
  const smoothedProgress = useRef(0);
  const smoothedPtr = useRef({ x: 0, y: 0 });
  const scratchRef = useRef({
    pos: new THREE.Vector3(),
    look: new THREE.Vector3(),
    sample: new THREE.Vector3(),
    portalAnchor: new THREE.Vector3(0, 0, -41.4),
    camFwd: new THREE.Vector3(),
    toWord: new THREE.Vector3(),
    bgColor: new THREE.Color("#F4F2EC"),
    slabColor: new THREE.Color("#e6e3da"),
    edgeBase: new THREE.Color("#64615b"),
    edgeAccent: new THREE.Color("#1d1c1a"),
    photoTarget: new THREE.Color("#f5f3ee"),
  });

  useEffect(() => {
    targetInvertRef.current = inverted ? 1 : 0;
  }, [inverted]);

  const sharedBoxGeo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const { baseGeo, accentGeo, blackBoxes, imageCubes } = useMemo(
    () => buildBoxLattice(mobile),
    [mobile]
  );

  // Deduplicated CanvasTextures for Light (dark ink) and Dark (warm ivory ink) without redraws
  const { wordLightTextures, wordDarkTextures, uniqueWordTextures } = useMemo(() => {
    if (typeof document === "undefined") {
      return {
        wordLightTextures: [] as THREE.CanvasTexture[],
        wordDarkTextures: [] as THREE.CanvasTexture[],
        uniqueWordTextures: [] as THREE.CanvasTexture[],
      };
    }
    const cache = new Map<string, THREE.CanvasTexture>();
    const lightList = WORDS.map((w, i) => {
      const secondary = i % 3 === 2;
      const key = `L|${w.text}|${w.serif ? 1 : 0}|${secondary ? 1 : 0}`;
      let tex = cache.get(key);
      if (!tex) {
        tex = createWordTexture(w.text, !!w.serif, secondary, false);
        cache.set(key, tex);
      }
      return tex;
    });
    const darkList = WORDS.map((w, i) => {
      const secondary = i % 3 === 2;
      const key = `D|${w.text}|${w.serif ? 1 : 0}|${secondary ? 1 : 0}`;
      let tex = cache.get(key);
      if (!tex) {
        tex = createWordTexture(w.text, !!w.serif, secondary, true);
        cache.set(key, tex);
      }
      return tex;
    });
    return {
      wordLightTextures: lightList,
      wordDarkTextures: darkList,
      uniqueWordTextures: Array.from(cache.values()),
    };
  }, []);

  useEffect(() => {
    if (typeof document === "undefined" || !document.fonts?.ready) return;
    let alive = true;
    document.fonts.ready.then(() => {
      if (!alive) return;
      const done = new Set<THREE.CanvasTexture>();
      wordLightTextures.forEach((tex, i) => {
        if (done.has(tex)) return;
        done.add(tex);
        const w = WORDS[i];
        const fresh = createWordTexture(w.text, !!w.serif, i % 3 === 2, false);
        tex.image = fresh.image;
        tex.needsUpdate = true;
        fresh.dispose();
      });
      wordDarkTextures.forEach((tex, i) => {
        if (done.has(tex)) return;
        done.add(tex);
        const w = WORDS[i];
        const fresh = createWordTexture(w.text, !!w.serif, i % 3 === 2, true);
        tex.image = fresh.image;
        tex.needsUpdate = true;
        fresh.dispose();
      });
    });
    return () => {
      alive = false;
    };
  }, [wordLightTextures, wordDarkTextures]);

  // Populate plain background / midground black cubes in one batched InstancedMesh
  useEffect(() => {
    const mesh = blackMesh.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    blackBoxes.forEach((b, i) => {
      dummy.position.set(b.position[0], b.position[1], b.position[2]);
      dummy.scale.set(b.scale[0], b.scale[1], b.scale[2]);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [blackBoxes]);

  // Build shared per-(url, tint) materials, assign 6-face material tuples to cubes, and load textures
  useEffect(() => {
    let alive = true;
    const pool = materialPoolRef.current;
    const loader = new THREE.TextureLoader();

    const getOrCreateEntry = (url: string, tint: string): MaterialEntry => {
      const key = `${url}|${tint}`;
      let entry = pool.byKey.get(key);
      if (!entry) {
        const existingTex = pool.textures.get(url) ?? null;
        const mat = new THREE.MeshBasicMaterial({
          color: existingTex ? new THREE.Color(tint) : new THREE.Color("#e6e3da"),
          map: existingTex,
        });
        entry = {
          key,
          url,
          targetTint: new THREE.Color(tint),
          mat,
          loaded: Boolean(existingTex),
          blend: existingTex ? 1 : 0,
        };
        pool.byKey.set(key, entry);
        pool.entries.push(entry);
      }
      return entry;
    };

    const neededUrls = new Set<string>();

    // Assign [right (+X), left (-X), top (+Y), bottom (-Y), front (+Z), back (-Z)] per cube
    imageCubes.forEach((cube) => {
      const mesh = imageMeshRefs.current[cube.id];
      if (!mesh) return;
      const faceUrls = [
        cube.faces.right,
        cube.faces.left,
        cube.faces.top,
        cube.faces.bottom,
        cube.faces.front,
        cube.faces.back,
      ];
      faceUrls.forEach((u) => neededUrls.add(u));
      mesh.material = faceUrls.map((u) => getOrCreateEntry(u, cube.tint).mat);
    });

    // Load every needed unique image URL once with aspect-ratio center-crop cover mapping
    neededUrls.forEach((url) => {
      if (pool.textures.has(url)) return;
      loader.load(url, (tex) => {
        if (!alive) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;

        const img = tex.image as { width?: number; height?: number } | undefined;
        if (img?.width && img?.height) {
          const aspect = img.width / img.height;
          if (aspect > 1) {
            tex.repeat.set(1 / aspect, 1);
            tex.offset.set((1 - 1 / aspect) * 0.5, 0);
          } else if (aspect < 1) {
            tex.repeat.set(1, aspect);
            tex.offset.set(0, (1 - aspect) * 0.5);
          }
        }
        tex.needsUpdate = true;
        pool.textures.set(url, tex);

        pool.entries.forEach((entry) => {
          if (entry.url === url) {
            entry.mat.map = tex;
            entry.mat.needsUpdate = true;
            entry.loaded = true;
          }
        });
      });
    });

    return () => {
      alive = false;
    };
  }, [imageCubes]);

  // Dispose shared material pool & textures only on unmount
  useEffect(() => {
    const pool = materialPoolRef.current;
    return () => {
      pool.entries.forEach((e) => e.mat.dispose());
      pool.textures.forEach((t) => t.dispose());
      pool.entries = [];
      pool.byKey.clear();
      pool.textures.clear();
    };
  }, []);

  // Load closing portal interior image
  useEffect(() => {
    let alive = true;
    const loader = new THREE.TextureLoader();
    loader.load("/media/philosophy-interior.jpg", (tex) => {
      if (!alive) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      portalTexRef.current = tex;
      if (portalMat.current) {
        portalMat.current.map = tex;
        portalMat.current.needsUpdate = true;
      }
    });
    return () => {
      alive = false;
      portalTexRef.current?.dispose();
      portalTexRef.current = null;
    };
  }, []);

  useEffect(() => {
    const initialBlend = targetInvertRef.current;
    const baseMat = createGridLineMaterial(
      initialBlend > 0.5 ? COLOR_EDGE_BASE_DARK : COLOR_EDGE_BASE_LIGHT,
      0.48,
      0.72,
      initialBlend
    );
    const accentMat = createGridLineMaterial(
      initialBlend > 0.5 ? COLOR_EDGE_ACCENT_DARK : COLOR_EDGE_ACCENT_LIGHT,
      0.62,
      0.92,
      initialBlend
    );
    gridShadersRef.current = { base: baseMat, accent: accentMat };
    if (baseLinesRef.current) baseLinesRef.current.material = baseMat;
    if (accentLinesRef.current) accentLinesRef.current.material = accentMat;

    return () => {
      baseMat.dispose();
      accentMat.dispose();
      gridShadersRef.current = null;
    };
  }, []);

  useEffect(() => {
    return () => {
      sharedBoxGeo.dispose();
      baseGeo.dispose();
      accentGeo.dispose();
      uniqueWordTextures.forEach((t) => t.dispose());
    };
  }, [sharedBoxGeo, baseGeo, accentGeo, uniqueWordTextures]);

  useFrame((_, delta) => {
    const st = stateRef.current;
    const dt = Math.min(delta, 0.05);
    smoothedProgress.current = THREE.MathUtils.damp(smoothedProgress.current, st.progress, 9.0, dt);
    smoothedPtr.current.x = THREE.MathUtils.damp(smoothedPtr.current.x, st.pointerX, 5, dt);
    smoothedPtr.current.y = THREE.MathUtils.damp(smoothedPtr.current.y, st.pointerY, 5, dt);
    themeBlend.current = THREE.MathUtils.damp(themeBlend.current, targetInvertRef.current, 4.8, dt);

    const p = THREE.MathUtils.clamp(smoothedProgress.current, 0, 1);
    const t = THREE.MathUtils.clamp(themeBlend.current, 0, 1);
    const u = mapScrollToRailU(p);

    // 1. Uniform straight-line + corner-arc camera travel
    const {
      pos,
      look,
      sample,
      portalAnchor,
      camFwd,
      toWord,
      bgColor,
      slabColor,
      edgeBase,
      edgeAccent,
      photoTarget,
    } = scratchRef.current;
    RAIL.getPointAt(u, pos);

    look.set(0, 0, 0);
    for (let i = 0; i < LOOK_OFFSETS.length; i++) {
      const su = Math.min(1, u + LOOK_OFFSETS[i]);
      if (u + LOOK_OFFSETS[i] <= 1) {
        RAIL.getPointAt(su, sample);
      } else {
        const overshoot = (u + LOOK_OFFSETS[i] - 1) * 32;
        sample.copy(portalAnchor);
        sample.z -= overshoot;
      }
      look.add(sample);
    }
    look.multiplyScalar(1 / LOOK_OFFSETS.length);

    const ptrWeight = THREE.MathUtils.clamp(1 - (p - 0.62) / 0.14, 0, 1);
    const px = pos.x + smoothedPtr.current.x * 0.12 * ptrWeight;
    const py = pos.y + smoothedPtr.current.y * 0.09 * ptrWeight;

    camera.position.set(px, py, pos.z);
    camera.up.set(0, 1, 0);
    camera.lookAt(look);

    // 2. Smooth Light <-> Dark architectural color interpolation (zero reload)
    bgColor.copy(COLOR_BG_LIGHT).lerp(COLOR_BG_DARK, t);
    slabColor.copy(COLOR_SLAB_LIGHT).lerp(COLOR_SLAB_DARK, t);
    edgeBase.copy(COLOR_EDGE_BASE_LIGHT).lerp(COLOR_EDGE_BASE_DARK, t);
    edgeAccent.copy(COLOR_EDGE_ACCENT_LIGHT).lerp(COLOR_EDGE_ACCENT_DARK, t);

    if (bgColorRef.current) bgColorRef.current.copy(bgColor);
    if (fogRef.current) fogRef.current.color.copy(bgColor);

    const boxOut = 1 - THREE.MathUtils.smoothstep(p, 0.94, 0.995);
    const boxVisLight = (0.85 + 0.15 * THREE.MathUtils.smoothstep(p, 0.0, 0.14)) * boxOut;
    const boxVisDark = (0.45 + 0.55 * THREE.MathUtils.smoothstep(p, 0.0, 0.14)) * boxOut;
    const boxVis = THREE.MathUtils.lerp(boxVisLight, boxVisDark, t);

    const shaders = gridShadersRef.current;
    if (shaders) {
      shaders.base.uniforms.uColor.value.copy(edgeBase);
      shaders.base.uniforms.uBoxVis.value = boxVis;
      shaders.base.uniforms.uDarkBlend.value = t;

      shaders.accent.uniforms.uColor.value.copy(edgeAccent);
      shaders.accent.uniforms.uBoxVis.value = boxVis;
      shaders.accent.uniforms.uDarkBlend.value = t;
    }
    if (blackMat.current) {
      const coreVis = (0.35 + 0.65 * THREE.MathUtils.smoothstep(p, 0.04, 0.18)) * boxOut;
      blackMat.current.color.copy(bgColor).lerp(slabColor, coreVis);
    }

    // Architectural photography preserves natural original colors in BOTH Light and Dark themes
    photoTarget.copy(COLOR_PHOTO_LIGHT_DIM);
    const entries = materialPoolRef.current.entries;
    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      if (!entry.loaded) {
        entry.mat.color.copy(slabColor);
        continue;
      }
      entry.blend = THREE.MathUtils.damp(entry.blend, 1, 8, dt);
      photoTarget.copy(entry.targetTint);
      entry.mat.color.copy(bgColor).lerp(photoTarget, boxOut * entry.blend);
    }

    // 3. Spatial typography opacity tuned by 3D frustum distance & smooth ink crossfade
    camFwd.subVectors(look, camera.position).normalize();
    const wordsGlobalIn = THREE.MathUtils.smoothstep(p, 0.05, 0.14);
    const wordsGlobalOut = 1 - THREE.MathUtils.smoothstep(p, 0.935, 0.985);
    const globalAlpha = wordsGlobalIn * wordsGlobalOut;
    const lightWeight = 1 - t;
    const darkWeight = t;

    for (let i = 0; i < WORDS.length; i++) {
      const spec = WORDS[i];
      const spatial = WORD_SPATIAL[i];
      toWord.subVectors(spatial.pos, camera.position);
      const fwd = toWord.dot(camFwd);
      const facingDot = spatial.facing.dot(camFwd);
      const facingFade = THREE.MathUtils.smoothstep(-facingDot, 0.55, 0.85);
      const farFade = 1 - THREE.MathUtils.smoothstep(fwd, 13.5, 22.0);
      const nearFade = THREE.MathUtils.smoothstep(fwd, 2.2, 4.4);
      const baseAlpha = spec.baseOpacity * globalAlpha * facingFade * farFade * nearFade;

      const lightMat = wordLightMats.current[i];
      if (lightMat) {
        lightMat.opacity = baseAlpha * lightWeight;
        lightMat.visible = lightMat.opacity > 0.004;
      }
      const darkMat = wordDarkMats.current[i];
      if (darkMat) {
        darkMat.opacity = baseAlpha * darkWeight;
        darkMat.visible = darkMat.opacity > 0.004;
      }
    }

    // 4. Stage 06 Interior Portal reveal inside aligned Leg 3 box frame
    if (portalMat.current) {
      portalMat.current.opacity = THREE.MathUtils.smoothstep(p, 0.7, 0.88);
    }
  });

  return (
    <>
      <color ref={bgColorRef} attach="background" args={["#F4F2EC"]} />
      <fog ref={fogRef} attach="fog" args={["#F4F2EC", 18, 54]} />

      <lineSegments ref={baseLinesRef} geometry={baseGeo}>
        <lineBasicMaterial color="#524f49" transparent opacity={0.28} />
      </lineSegments>
      <lineSegments ref={accentLinesRef} geometry={accentGeo}>
        <lineBasicMaterial color="#1d1c1a" transparent opacity={0.44} />
      </lineSegments>

      {/* Non-image midground/background cubes blending cleanly with active theme */}
      {blackBoxes.length > 0 && (
        <instancedMesh
          key={`black-${blackBoxes.length}`}
          ref={blackMesh}
          geometry={sharedBoxGeo}
          args={[undefined, undefined, blackBoxes.length]}
        >
          <meshBasicMaterial ref={blackMat} color="#e6e3da" />
        </instancedMesh>
      )}

      {/* Multi-face architectural photography cubes preserving original photo colors */}
      {imageCubes.map((cube) => (
        <mesh
          key={cube.id}
          position={cube.position}
          scale={cube.scale}
          geometry={sharedBoxGeo}
          ref={(el) => {
            imageMeshRefs.current[cube.id] = el;
          }}
        >
          <meshBasicMaterial color="#e6e3da" />
        </mesh>
      ))}

      {/* Dual-texture crossfading typography (dark ink in Light theme, ivory in Dark theme) */}
      {WORDS.map((w, idx) => {
        const wordScale: [number, number] = mobile ? [w.scale[0] * 0.72, w.scale[1] * 0.72] : w.scale;
        return (
        <group key={`${w.text}-${idx}`} position={w.position} rotation={w.rotation}>
          <mesh>
            <planeGeometry args={wordScale} />
            <meshBasicMaterial
              ref={(el) => {
                wordLightMats.current[idx] = el;
              }}
              map={wordLightTextures[idx]}
              transparent
              opacity={0}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <mesh>
            <planeGeometry args={wordScale} />
            <meshBasicMaterial
              ref={(el) => {
                wordDarkMats.current[idx] = el;
              }}
              map={wordDarkTextures[idx]}
              transparent
              opacity={0}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </group>
        );
      })}

      {/* Central Portal Architectural Interior Opening (z = -41.4) */}
      <mesh position={[0, 0, -41.4]}>
        <planeGeometry args={[UNIT * 0.96, UNIT * 0.96]} />
        <meshBasicMaterial
          ref={portalMat}
          color="#ffffff"
          transparent
          opacity={0}
          fog={false}
          toneMapped={false}
        />
      </mesh>
    </>
  );
}

const subscribeMedia = (query: string) => (cb: () => void) => {
  const mql = window.matchMedia(query);
  mql.addEventListener("change", cb);
  return () => mql.removeEventListener("change", cb);
};

const subscribeWebGL = () => () => {};
function getWebGLSnapshot(): boolean {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function PhilosophyTesseract({
  stateRef,
  active,
  inverted,
  onFallbackChange,
}: {
  stateRef: React.RefObject<TesseractProgress>;
  active: boolean;
  inverted: boolean;
  onFallbackChange?: (fallback: boolean) => void;
}) {
  const mounted = useSyncExternalStore(
    subscribeWebGL,
    () => true,
    () => false
  );
  const webglOk = useSyncExternalStore(
    subscribeWebGL,
    getWebGLSnapshot,
    () => true
  );
  const reducedMotion = useSyncExternalStore(
    subscribeMedia("(prefers-reduced-motion: reduce)"),
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );
  const isMobile = useSyncExternalStore(
    subscribeMedia("(max-width: 767px)"),
    () => window.matchMedia("(max-width: 767px)").matches,
    () => false
  );

  useEffect(() => {
    onFallbackChange?.(!webglOk || reducedMotion);
  }, [webglOk, reducedMotion, onFallbackChange]);

  if (!mounted || !webglOk || reducedMotion) {
    return null;
  }

  return (
    <Canvas
      className="ph__canvas"
      frameloop={active ? "always" : "never"}
      dpr={isMobile ? [1, 1.35] : [1, 1.75]}
      camera={{
        fov: isMobile ? 68 : 50,
        near: 0.1,
        far: 80,
        position: isMobile ? [-18.4, 0, 6.2] : [-18.4, 0, 5.2],
      }}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        alpha: false,
      }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          onFallbackChange?.(true);
        });
      }}
    >
      <TesseractScene stateRef={stateRef} mobile={isMobile} inverted={inverted} />
    </Canvas>
  );
}
