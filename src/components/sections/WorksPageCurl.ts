import * as THREE from "three";

type ThemeTokens = {
  paper: string;
  grid: string;
  gridMajor: string;
  line: string;
  cell: number;
  major: number;
};

function readThemeTokens(el: HTMLElement): ThemeTokens {
  const cs = getComputedStyle(document.documentElement);
  const sheetCs = getComputedStyle(el);
  const cell = parseFloat(cs.getPropertyValue("--cell")) || 16;
  const major = parseFloat(cs.getPropertyValue("--major")) || cell * 8;
  return {
    paper: sheetCs.backgroundColor || cs.getPropertyValue("--paper-sheet").trim() || "#f5f3ec",
    grid: cs.getPropertyValue("--grid").trim() || "rgba(18, 18, 17, 0.068)",
    gridMajor: cs.getPropertyValue("--grid-major").trim() || "rgba(18, 18, 17, 0.11)",
    line: cs.getPropertyValue("--line").trim() || "rgba(18, 18, 17, 0.18)",
    cell,
    major,
  };
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  if (!img.complete || img.naturalWidth === 0 || img.naturalHeight === 0 || dw <= 0 || dh <= 0) return;
  const ir = img.naturalWidth / img.naturalHeight;
  const dr = dw / dh;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;
  if (ir > dr) {
    sw = img.naturalHeight * dr;
    sx = (img.naturalWidth - sw) * 0.5;
  } else {
    sh = img.naturalWidth / dr;
    sy = (img.naturalHeight - sh) * 0.5;
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(dx, dy, dw, dh);
  ctx.clip();
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  ctx.restore();
}

function drawWrappedLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number
) {
  const words = text.trim().split(/\s+/);
  let line = "";
  let cy = y;
  let count = 0;
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      count++;
      if (count >= maxLines) {
        let truncated = line;
        while (truncated.length > 3 && ctx.measureText(`${truncated}…`).width > maxWidth) {
          truncated = truncated.slice(0, -1);
        }
        ctx.fillText(`${truncated}…`, x, cy);
        return;
      }
      ctx.fillText(line, x, cy);
      line = words[i];
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line && count < maxLines) {
    ctx.fillText(line, x, cy);
  }
}

/**
 * Renders the exact live HTML sheet (grid, borders, hero photo, logo, typography, and title block)
 * onto an offscreen canvas so the WebGL curl mesh matches the stationary HTML sheet seamlessly.
 */
export function bakeSheetTexture(sheetEl: HTMLElement): THREE.CanvasTexture | null {
  const link = sheetEl.querySelector<HTMLElement>(".wk__sheet-link");
  if (!link) return null;
  const rect = link.getBoundingClientRect();
  if (rect.width < 10 || rect.height < 10) return null;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.round(rect.width);
  const h = Math.round(rect.height);

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.scale(dpr, dpr);
  const tokens = readThemeTokens(link);
  const cell = tokens.cell;
  const major = tokens.major;

  // 1. Opaque architectural paper base
  ctx.fillStyle = tokens.paper;
  ctx.fillRect(0, 0, w, h);

  // 2. Architectural grid matching CSS --cell (16px) & --major (128px) and exact 1px CSS hairlines
  ctx.lineWidth = 1;
  ctx.strokeStyle = tokens.grid;
  for (let x = cell; x < w; x += cell) {
    if (Math.round(x) % Math.round(major) === 0) continue;
    ctx.beginPath();
    ctx.moveTo(x - 0.5, 0);
    ctx.lineTo(x - 0.5, h);
    ctx.stroke();
  }
  for (let y = cell; y < h; y += cell) {
    if (Math.round(y) % Math.round(major) === 0) continue;
    ctx.beginPath();
    ctx.moveTo(0, y - 0.5);
    ctx.lineTo(w, y - 0.5);
    ctx.stroke();
  }
  ctx.strokeStyle = tokens.gridMajor;
  for (let x = major; x < w; x += major) {
    ctx.beginPath();
    ctx.moveTo(x - 0.5, 0);
    ctx.lineTo(x - 0.5, h);
    ctx.stroke();
  }
  for (let y = major; y < h; y += major) {
    ctx.beginPath();
    ctx.moveTo(0, y - 0.5);
    ctx.lineTo(w, y - 0.5);
    ctx.stroke();
  }

  // 3. Outer border & 10px inset perimeter border + 120px tick marks
  ctx.strokeStyle = tokens.line;
  ctx.strokeRect(0.5, 0.5, w - 1, h - 1);
  ctx.save();
  ctx.globalAlpha = 0.72;
  ctx.strokeRect(10.5, 10.5, w - 21, h - 21);
  ctx.globalAlpha = 0.65;
  for (let x = 120; x < w; x += 120) {
    ctx.beginPath();
    ctx.moveTo(x - 0.5, 0);
    ctx.lineTo(x - 0.5, 9);
    ctx.moveTo(x - 0.5, h - 9);
    ctx.lineTo(x - 0.5, h);
    ctx.stroke();
  }
  for (let y = 120; y < h; y += 120) {
    ctx.beginPath();
    ctx.moveTo(0, y - 0.5);
    ctx.lineTo(9, y - 0.5);
    ctx.moveTo(w - 9, y - 0.5);
    ctx.lineTo(w, y - 0.5);
    ctx.stroke();
  }
  ctx.restore();

  // 4. Hero architectural photograph
  const photoImg = link.querySelector<HTMLImageElement>(".wk__sheet-photo img");
  const photoBox = link.querySelector<HTMLElement>(".wk__sheet-photo");
  if (photoImg && photoBox) {
    const pr = photoBox.getBoundingClientRect();
    drawCoverImage(ctx, photoImg, pr.left - rect.left, pr.top - rect.top, pr.width, pr.height);
  }

  // 5. Right-side editorial metadata & typography (preserving exact CSS letterSpacing, wordSpacing & DOM boxes)
  const applyTypography = (cs: CSSStyleDeclaration) => {
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    ctx.fillStyle = cs.color;
    const ctxAny = ctx as CanvasRenderingContext2D & { letterSpacing?: string; wordSpacing?: string };
    if ("letterSpacing" in ctxAny) {
      ctxAny.letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
    }
    if ("wordSpacing" in ctxAny) {
      ctxAny.wordSpacing = cs.wordSpacing === "normal" ? "0px" : cs.wordSpacing;
    }
  };

  ctx.textBaseline = "middle";
  const drawTextEl = (el: HTMLElement | null, uppercase = false) => {
    if (!el) return;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    applyTypography(cs);
    const text = uppercase ? (el.textContent || "").toUpperCase() : el.textContent || "";
    ctx.fillText(text, r.left - rect.left, r.top - rect.top + r.height * 0.5);
  };

  drawTextEl(link.querySelector<HTMLElement>(".wk__sheet-id"), true);
  drawTextEl(link.querySelector<HTMLElement>(".wk__sheet-cat"), true);

  // Title (handles inline lead span + italic serif accent em at exact DOM coordinates)
  const titleEl = link.querySelector<HTMLElement>(".wk__sheet-title");
  if (titleEl) {
    const span = titleEl.querySelector<HTMLElement>("span");
    const em = titleEl.querySelector<HTMLElement>("em");
    if (span) {
      const sr = span.getBoundingClientRect();
      applyTypography(getComputedStyle(span));
      ctx.fillText(span.textContent || "", sr.left - rect.left, sr.top - rect.top + sr.height * 0.5);
    }
    if (em) {
      const er = em.getBoundingClientRect();
      applyTypography(getComputedStyle(em));
      ctx.fillText(em.textContent || "", er.left - rect.left, er.top - rect.top + er.height * 0.5);
    }
  }

  // Summary (wrapped up to 3 lines with exact letterSpacing & lineHeight)
  const descEl = link.querySelector<HTMLElement>(".wk__sheet-desc");
  if (descEl) {
    const dr = descEl.getBoundingClientRect();
    const dcs = getComputedStyle(descEl);
    applyTypography(dcs);
    ctx.textBaseline = "top";
    const lh = parseFloat(dcs.lineHeight) || parseFloat(dcs.fontSize) * 1.45;
    const offsetTop = (lh - parseFloat(dcs.fontSize)) * 0.25;
    drawWrappedLines(ctx, descEl.textContent || "", dr.left - rect.left, dr.top - rect.top + offsetTop, dr.width, lh, 3);
    ctx.textBaseline = "middle";
  }

  // Explore CTA + bottom border
  const exploreEl = link.querySelector<HTMLElement>(".wk__explore");
  if (exploreEl) {
    const exr = exploreEl.getBoundingClientRect();
    const exSpan = exploreEl.querySelector<HTMLElement>("span");
    const exArrow = exploreEl.querySelector<HTMLElement>("i");
    drawTextEl(exSpan, true);
    drawTextEl(exArrow, false);
    ctx.strokeStyle = getComputedStyle(exploreEl).borderBottomColor || tokens.line;
    ctx.beginPath();
    ctx.moveTo(exr.left - rect.left, exr.bottom - rect.top - 0.5);
    ctx.lineTo(exr.right - rect.left, exr.bottom - rect.top - 0.5);
    ctx.stroke();
  }

  // 6. Title block (Auratects logo + 4-sided border + row dividers + project data rows)
  const tblock = link.querySelector<HTMLElement>(".wk__tblock");
  if (tblock) {
    const tbr = tblock.getBoundingClientRect();
    const tbCs = getComputedStyle(tblock);
    ctx.fillStyle = tbCs.backgroundColor || tokens.paper;
    ctx.fillRect(tbr.left - rect.left, tbr.top - rect.top, tbr.width, tbr.height);
    ctx.strokeStyle = tbCs.borderTopColor || tokens.line;
    ctx.strokeRect(tbr.left - rect.left + 0.5, tbr.top - rect.top + 0.5, tbr.width - 1, tbr.height - 1);

    const logoBox = tblock.querySelector<HTMLElement>(".wk__tblock-logo");
    const logoImg = tblock.querySelector<HTMLImageElement>(".wk__tblock-logo img");
    if (logoBox && logoImg && logoImg.complete && logoImg.naturalWidth > 0) {
      const lr = logoBox.getBoundingClientRect();
      const ir = logoImg.getBoundingClientRect();
      ctx.strokeStyle = getComputedStyle(logoBox).borderRightColor || tokens.line;
      ctx.beginPath();
      ctx.moveTo(lr.right - rect.left - 0.5, lr.top - rect.top);
      ctx.lineTo(lr.right - rect.left - 0.5, lr.bottom - rect.top);
      ctx.stroke();
      ctx.drawImage(logoImg, ir.left - rect.left, ir.top - rect.top, ir.width, ir.height);
    }

    const rows = tblock.querySelectorAll<HTMLElement>(".wk__tblock-rows > div");
    rows.forEach((row, idx) => {
      const rr = row.getBoundingClientRect();
      if (idx < rows.length - 1) {
        ctx.strokeStyle = getComputedStyle(row).borderBottomColor || tokens.line;
        ctx.beginPath();
        ctx.moveTo(rr.left - rect.left, rr.bottom - rect.top - 0.5);
        ctx.lineTo(rr.right - rect.left, rr.bottom - rect.top - 0.5);
        ctx.stroke();
      }
      drawTextEl(row.querySelector<HTMLElement>("dt"), true);
      drawTextEl(row.querySelector<HTMLElement>("dd"), false);
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

const CURL_VERTEX = /* glsl */ `
  uniform float uProgress;
  uniform float uWidth;
  uniform float uHeight;
  uniform float uRadius;

  varying vec2 vUv;
  varying float vShade;
  varying float vCurlMask;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Diagonal sweep direction from bottom-right (W/2, -H/2) to upper-left (-W/2, H/2)
    vec2 pStart = vec2(uWidth * 0.5, -uHeight * 0.5);
    vec2 dir = normalize(vec2(-uWidth, uHeight));
    vec2 perpDir = vec2(-dir.y, dir.x);

    float sMax = length(vec2(uWidth, uHeight));
    vec2 rel = pos.xy - pStart;
    float s = dot(rel, dir);
    float perp = dot(rel, perpDir);

    // Fold axis travels across the entire sheet from bottom-right to upper-left
    float r = uRadius * (0.65 + 0.55 * sin(uProgress * 3.14159265));
    float sFold = mix(-r * 0.15, sMax + r * 3.25, uProgress);
    float dist = sFold - s;

    vec3 n = vec3(0.0, 0.0, 1.0);
    float curlMask = 0.0;

    if (dist > 0.0) {
      float arc = 3.14159265 * r;
      if (dist < arc) {
        float theta = dist / r;
        float sNew = sFold - r * sin(theta);
        float zNew = r * (1.0 - cos(theta));
        pos.xy = pStart + dir * sNew + perpDir * perp;
        pos.z = zNew;

        // Cylindrical surface normal for realistic paper lighting
        vec2 radial = -dir * sin(theta);
        n = normalize(vec3(radial.x, radial.y, cos(theta)));
        curlMask = sin(theta);
      } else {
        // Turned-over flat flap continuing smoothly toward upper-left
        float extra = dist - arc;
        float sNew = sFold + extra;
        // Subtle natural paper lift at the turned edge
        float zNew = 2.0 * r + extra * 0.06;
        pos.xy = pStart + dir * sNew + perpDir * perp;
        pos.z = zNew;
        n = normalize(vec3(dir.x * 0.06, dir.y * 0.06, -1.0));
        curlMask = 0.25;
      }
    }

    // Gentle upward-left clearance as the page finishes turning over
    float clearPhase = smoothstep(0.76, 1.0, uProgress);
    pos.xy += dir * (clearPhase * 0.18 * sMax);

    vec3 lightDir = normalize(vec3(-0.35, 0.45, 0.85));
    float ndl = abs(dot(n, lightDir));
    float curvedShade = mix(0.84, 1.0, ndl);
    vShade = mix(1.0, curvedShade, smoothstep(0.0, 0.14, curlMask));
    vCurlMask = curlMask;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const CURL_FRAGMENT = /* glsl */ `
  uniform sampler2D uFrontTex;
  uniform vec3 uBackColor;
  uniform float uOpacity;

  varying vec2 vUv;
  varying float vShade;
  varying float vCurlMask;

  void main() {
    if (gl_FrontFacing) {
      vec4 tex = texture2D(uFrontTex, vUv);
      vec3 col = tex.rgb * vShade;
      // Subtle ambient crease darkening right along the inner fold
      col *= (1.0 - vCurlMask * 0.05);
      gl_FragColor = vec4(col, tex.a * uOpacity);
    } else {
      // Natural warm off-white paper backside (no mirrored text)
      float edge = smoothstep(0.0, 0.012, vUv.x) * smoothstep(1.0, 0.988, vUv.x)
                 * smoothstep(0.0, 0.018, vUv.y) * smoothstep(1.0, 0.982, vUv.y);
      vec3 back = uBackColor * mix(0.94, 1.02, clamp(vShade, 0.0, 1.0));
      back = mix(back * 0.88, back, edge);
      gl_FragColor = vec4(back, uOpacity);
    }
  }
`;

const SHADOW_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SHADOW_FRAGMENT = /* glsl */ `
  uniform float uProgress;
  uniform float uWidth;
  uniform float uHeight;
  uniform float uRadius;
  uniform float uOpacity;

  varying vec2 vUv;

  void main() {
    vec2 p = vec2((vUv.x - 0.5) * uWidth, (vUv.y - 0.5) * uHeight);
    vec2 pStart = vec2(uWidth * 0.5, -uHeight * 0.5);
    vec2 dir = normalize(vec2(-uWidth, uHeight));
    float sMax = length(vec2(uWidth, uHeight));
    float r = uRadius * (0.65 + 0.55 * sin(uProgress * 3.14159265));
    float sFold = mix(-r * 0.15, sMax + r * 3.25, uProgress);
    float s = dot(p - pStart, dir);

    // Soft contact shadow cast onto the stationary sheet just ahead of the fold line
    float ahead = s - sFold;
    float shadowBand = exp(-max(ahead, 0.0) * 5.5) * step(-0.04, ahead);
    float behind = sFold - s;
    float underTurn = smoothstep(0.0, r * 2.2, behind) * (1.0 - smoothstep(r * 2.2, r * 5.2, behind));

    float alpha = (shadowBand * 0.24 + underTurn * 0.12) * uOpacity;
    gl_FragColor = vec4(0.06, 0.055, 0.05, alpha);
  }
`;

export class PageCurlStage {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private shadowMesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private textures: (THREE.CanvasTexture | null)[] = [];
  private width = 1.72;
  private height = 1.0;
  private active = false;

  constructor(private canvas: HTMLCanvasElement, private stackEl: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(34, 1.72, 0.1, 20);

    const geom = new THREE.PlaneGeometry(this.width, this.height, 72, 44);
    const mat = new THREE.ShaderMaterial({
      vertexShader: CURL_VERTEX,
      fragmentShader: CURL_FRAGMENT,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: true,
      uniforms: {
        uProgress: { value: 0 },
        uWidth: { value: this.width },
        uHeight: { value: this.height },
        uRadius: { value: 0.21 },
        uFrontTex: { value: null },
        uBackColor: { value: new THREE.Color("#f5f3ee") },
        uOpacity: { value: 1 },
      },
    });
    this.mesh = new THREE.Mesh(geom, mat);
    this.mesh.position.z = 0.002;
    this.scene.add(this.mesh);

    const shadowGeom = new THREE.PlaneGeometry(this.width, this.height, 1, 1);
    const shadowMat = new THREE.ShaderMaterial({
      vertexShader: SHADOW_VERTEX,
      fragmentShader: SHADOW_FRAGMENT,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uProgress: { value: 0 },
        uWidth: { value: this.width },
        uHeight: { value: this.height },
        uRadius: { value: 0.21 },
        uOpacity: { value: 1 },
      },
    });
    this.shadowMesh = new THREE.Mesh(shadowGeom, shadowMat);
    this.shadowMesh.position.z = 0.0005;
    this.scene.add(this.shadowMesh);

    this.resize();
  }

  resize() {
    const r = this.stackEl.getBoundingClientRect();
    if (r.width < 10 || r.height < 10) return;

    const aspect = r.width / r.height;
    this.width = aspect;
    this.height = 1.0;

    // Expand the WebGL viewport slightly around the sheet so lifted corners never clip
    const padFactor = 1.38;
    const cw = Math.round(r.width * padFactor);
    const ch = Math.round(r.height * padFactor);
    this.renderer.setSize(cw, ch, false);

    this.camera.aspect = cw / ch;
    const fovRad = THREE.MathUtils.degToRad(this.camera.fov);
    const camZ = (this.height * padFactor) / (2 * Math.tan(fovRad * 0.5));
    this.camera.position.set(0, 0, camZ);
    this.camera.lookAt(0, 0, 0);
    this.camera.updateProjectionMatrix();

    this.mesh.geometry.dispose();
    this.mesh.geometry = new THREE.PlaneGeometry(this.width, this.height, 72, 44);
    this.mesh.material.uniforms.uWidth.value = this.width;
    this.mesh.material.uniforms.uHeight.value = this.height;

    this.shadowMesh.geometry.dispose();
    this.shadowMesh.geometry = new THREE.PlaneGeometry(this.width, this.height, 1, 1);
    this.shadowMesh.material.uniforms.uWidth.value = this.width;
    this.shadowMesh.material.uniforms.uHeight.value = this.height;
  }

  invalidateTextures() {
    this.textures.forEach((t) => t?.dispose());
    this.textures = [];
  }

  renderTurn(sheetIdx: number, sheetEl: HTMLElement, progress: number, keepActive = false): boolean {
    const p = Math.min(1, Math.max(0, progress));
    if (!keepActive && (p <= 0.004 || p >= 0.996)) {
      if (this.active) {
        this.active = false;
        this.canvas.style.opacity = "0";
        this.renderer.clear();
      }
      return false;
    }

    let tex = this.textures[sheetIdx];
    if (!tex) {
      tex = bakeSheetTexture(sheetEl);
      if (!tex) return false;
      this.textures[sheetIdx] = tex;
    }

    const fadeOut = p > 0.62 ? Math.max(0, 1 - (p - 0.62) / 0.34) : 1;
    const fadeShadow = p < 0.08 ? p / 0.08 : fadeOut;

    this.mesh.material.uniforms.uFrontTex.value = tex;
    this.mesh.material.uniforms.uProgress.value = Math.max(0.001, Math.min(0.999, p));
    this.mesh.material.uniforms.uOpacity.value = fadeOut;

    this.shadowMesh.material.uniforms.uProgress.value = Math.max(0.001, Math.min(0.999, p));
    this.shadowMesh.material.uniforms.uOpacity.value = fadeShadow;

    if (!this.active) {
      this.active = true;
      this.canvas.style.opacity = "1";
    }
    this.renderer.render(this.scene, this.camera);
    return true;
  }

  clear() {
    if (this.active) {
      this.active = false;
      this.canvas.style.opacity = "0";
      this.renderer.clear();
    }
  }

  dispose() {
    this.invalidateTextures();
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.shadowMesh.geometry.dispose();
    this.shadowMesh.material.dispose();
    this.renderer.dispose();
  }
}
