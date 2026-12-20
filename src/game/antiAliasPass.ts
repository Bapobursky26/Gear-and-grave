// GPU-accelerated WebGL Anti-Aliasing & Contrast-Adaptive Sharpening post-process pass
// Smooths stair-stepped / pixelated edges on high-DPI and large displays with zero GPU->CPU readback.

export type AntiAliasMode = 'auto' | 'off' | '4x' | '8x' | '16x' | '32x';
export type ActiveAntiAliasTier = 'off' | '4x' | '8x' | '16x' | '32x';

export interface AntiAliasSpec {
  tier: ActiveAntiAliasTier;
  renderScale: number;
  fxaaStrength: number; // 0 = off, 0.5..1.0 = edge blend strength
  subpixel: number; // 0.35..0.85 subpixel anti-aliasing blend
  sharpen: number; // 0..0.32 subtle contrast-adaptive detail sharpening
  samples: number; // 1 = fast 5-tap FXAA, 2 = 9-tap FXAA + diagonal refinement
  label: string;
}

export const ANTI_ALIAS_SPECS: Record<ActiveAntiAliasTier, AntiAliasSpec> = {
  off: {
    tier: 'off',
    renderScale: 2,
    fxaaStrength: 0,
    subpixel: 0,
    sharpen: 0,
    samples: 0,
    label: 'Off (Pixel Crisp)',
  },
  '4x': {
    tier: '4x',
    renderScale: 2.5,
    fxaaStrength: 0.62,
    subpixel: 0.45,
    sharpen: 0.1,
    samples: 1,
    label: '4x AA (Fast)',
  },
  '8x': {
    tier: '8x',
    renderScale: 3,
    fxaaStrength: 0.78,
    subpixel: 0.62,
    sharpen: 0.16,
    samples: 1,
    label: '8x AA (Balanced)',
  },
  '16x': {
    tier: '16x',
    renderScale: 4,
    fxaaStrength: 0.9,
    subpixel: 0.74,
    sharpen: 0.22,
    samples: 2,
    label: '16x AA (High)',
  },
  '32x': {
    tier: '32x',
    renderScale: 5,
    fxaaStrength: 1.0,
    subpixel: 0.86,
    sharpen: 0.26,
    samples: 2,
    label: '32x AA (Ultra)',
  },
};

export interface DetectedHardwareProfile {
  tier: '4x' | '8x' | '16x' | '32x';
  label: string;
  gpuName: string;
  maxTextureSize: number;
  webglSupported: boolean;
}

let cachedHardwareProfile: DetectedHardwareProfile | null = null;

export function detectHardwareAntiAlias(): DetectedHardwareProfile {
  if (cachedHardwareProfile) return cachedHardwareProfile;

  let webglSupported = false;
  let maxTextureSize = 2048;
  let gpuName = 'Standard Graphics';

  try {
    const probe = document.createElement('canvas');
    const gl = (probe.getContext('webgl2') ||
      probe.getContext('webgl') ||
      probe.getContext('experimental-webgl')) as WebGLRenderingContext | null;
    if (gl) {
      webglSupported = true;
      maxTextureSize = Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)) || 2048;
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      if (dbg) {
        const renderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '').trim();
        if (renderer) gpuName = renderer;
      }
      const loseExt = gl.getExtension('WEBGL_lose_context');
      if (loseExt) loseExt.loseContext();
    }
  } catch {
    webglSupported = false;
  }

  const cores = typeof navigator !== 'undefined' && navigator.hardwareConcurrency ? navigator.hardwareConcurrency : 4;
  const mem = typeof navigator !== 'undefined' && (navigator as unknown as { deviceMemory?: number }).deviceMemory
    ? Number((navigator as unknown as { deviceMemory?: number }).deviceMemory)
    : 4;
  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  const screenW = typeof window !== 'undefined' ? (window.screen?.width || window.innerWidth || 1280) : 1280;
  const screenH = typeof window !== 'undefined' ? (window.screen?.height || window.innerHeight || 720) : 720;
  const screenPixels = screenW * screenH * Math.min(dpr, 2.5);
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  const isMobile = /iPhone|iPad|iPod|Android|Mobile/i.test(ua);
  const gpuLower = gpuName.toLowerCase();

  const isSoftwareGpu = /swiftshader|llvmpipe|software|microsoft basic/i.test(gpuLower);
  const isHighEndDesktopGpu =
    /rtx|gtx 1[0-9]{3}|rx [5-9]|radeon pro|apple m[1-9]|apple gpu|arc a|quadro|vega|iris xe/i.test(gpuLower);
  const isMidGpu = /intel|uhd|iris|adreno [6-9]|mali-g|apple a1[4-9]|radeon|gtx/i.test(gpuLower);

  let score = 0;
  if (webglSupported) score += 2;
  if (isSoftwareGpu) score -= 4;
  if (isHighEndDesktopGpu && !isMobile) score += 4;
  else if (isMidGpu) score += 2;

  if (cores >= 8) score += 2;
  else if (cores >= 4) score += 1;

  if (mem >= 8) score += 2;
  else if (mem >= 4) score += 1;

  if (maxTextureSize >= 8192) score += 1;
  if (!isMobile && screenPixels >= 2_000_000) score += 1; // Large / 4K / desktop display benefits from higher AA
  if (isMobile) score -= 2; // Keep mobile battery & thermals smooth

  let tier: '4x' | '8x' | '16x' | '32x' = '8x';
  if (!webglSupported || isSoftwareGpu || score <= 2) {
    tier = '4x';
  } else if (score <= 5) {
    tier = '8x';
  } else if (score <= 8) {
    tier = '16x';
  } else {
    tier = maxTextureSize >= 4096 ? '32x' : '16x';
  }

  // Clamp 32x if screen is modest and mobile
  if (isMobile && tier === '32x') tier = '16x';

  cachedHardwareProfile = {
    tier,
    label: `${tier} (${isMobile ? 'Mobile' : 'Desktop'} Auto)`,
    gpuName,
    maxTextureSize,
    webglSupported,
  };
  return cachedHardwareProfile;
}

export function resolveAntiAliasSpec(mode: AntiAliasMode | undefined, pixelSharpFallback: boolean): AntiAliasSpec {
  let activeTier: ActiveAntiAliasTier;
  if (mode === 'off') {
    activeTier = 'off';
  } else if (mode === '4x' || mode === '8x' || mode === '16x' || mode === '32x') {
    activeTier = mode;
  } else if (!mode && pixelSharpFallback) {
    activeTier = 'off';
  } else {
    activeTier = detectHardwareAntiAlias().tier;
  }

  const base = ANTI_ALIAS_SPECS[activeTier];
  const hw = detectHardwareAntiAlias();
  // Ensure scaled texture width (480 * renderScale) never exceeds GPU maxTextureSize
  const maxSafeScale = Math.max(2, Math.floor((hw.maxTextureSize * 0.9) / 480));
  const clampedScale = Math.min(base.renderScale, maxSafeScale);
  return {
    ...base,
    renderScale: clampedScale,
  };
}

const VERT_SRC = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

// High-quality FXAA 3.11-inspired edge anti-aliasing + subpixel smoothing + subtle Contrast-Adaptive Sharpening (CAS)
const FRAG_SRC = `
precision highp float;
uniform sampler2D uTex;
uniform vec2 uTexel;
uniform float uStrength;
uniform float uSubpixel;
uniform float uSharpen;
uniform float uQuality; // 1.0 = fast 4x/8x, 2.0 = multi-tap 16x/32x
varying vec2 vUv;

float luma(vec3 c) {
  return dot(c, vec3(0.299, 0.587, 0.114));
}

void main() {
  vec4 centerTex = texture2D(uTex, vUv);
  vec3 rgbM = centerTex.rgb;
  if (uStrength <= 0.001) {
    gl_FragColor = vec4(rgbM, 1.0);
    return;
  }

  vec3 rgbNW = texture2D(uTex, vUv + vec2(-1.0, -1.0) * uTexel).rgb;
  vec3 rgbNE = texture2D(uTex, vUv + vec2( 1.0, -1.0) * uTexel).rgb;
  vec3 rgbSW = texture2D(uTex, vUv + vec2(-1.0,  1.0) * uTexel).rgb;
  vec3 rgbSE = texture2D(uTex, vUv + vec2( 1.0,  1.0) * uTexel).rgb;

  vec3 rgbN = texture2D(uTex, vUv + vec2( 0.0, -1.0) * uTexel).rgb;
  vec3 rgbS = texture2D(uTex, vUv + vec2( 0.0,  1.0) * uTexel).rgb;
  vec3 rgbW = texture2D(uTex, vUv + vec2(-1.0,  0.0) * uTexel).rgb;
  vec3 rgbE = texture2D(uTex, vUv + vec2( 1.0,  0.0) * uTexel).rgb;

  float lumaM  = luma(rgbM);
  float lumaNW = luma(rgbNW);
  float lumaNE = luma(rgbNE);
  float lumaSW = luma(rgbSW);
  float lumaSE = luma(rgbSE);
  float lumaN  = luma(rgbN);
  float lumaS  = luma(rgbS);
  float lumaW  = luma(rgbW);
  float lumaE  = luma(rgbE);

  float lumaMin = min(lumaM, min(min(min(lumaNW, lumaNE), min(lumaSW, lumaSE)), min(min(lumaN, lumaS), min(lumaW, lumaE))));
  float lumaMax = max(lumaM, max(max(max(lumaNW, lumaNE), max(lumaSW, lumaSE)), max(max(lumaN, lumaS), max(lumaW, lumaE))));
  float lumaRange = lumaMax - lumaMin;

  vec3 aaColor = rgbM;

  if (lumaRange >= max(0.0312, lumaMax * 0.085)) {
    vec2 dir;
    dir.x = -((lumaNW + lumaNE) - (lumaSW + lumaSE));
    dir.y =  ((lumaNW + lumaSW) - (lumaNE + lumaSE));

    float dirReduce = max((lumaNW + lumaNE + lumaSW + lumaSE) * (0.25 * 0.125), 1.0 / 128.0);
    float rcpDirMin = 1.0 / (min(abs(dir.x), abs(dir.y)) + dirReduce);
    float spanMax = mix(6.0, 10.0, clamp(uQuality - 1.0, 0.0, 1.0));
    dir = clamp(dir * rcpDirMin, vec2(-spanMax), vec2(spanMax)) * uTexel;

    vec3 rgbA = 0.5 * (
      texture2D(uTex, vUv + dir * (1.0 / 3.0 - 0.5)).rgb +
      texture2D(uTex, vUv + dir * (2.0 / 3.0 - 0.5)).rgb
    );

    vec3 rgbB = rgbA * 0.5 + 0.25 * (
      texture2D(uTex, vUv + dir * -0.5).rgb +
      texture2D(uTex, vUv + dir *  0.5).rgb
    );

    float lumaB = luma(rgbB);
    vec3 edgeFiltered = (lumaB < lumaMin || lumaB > lumaMax) ? rgbA : rgbB;

    // Protect 1px dark-ink silhouettes while smoothing diagonal stair-steps smoothly
    float diagWeight = smoothstep(0.0, 0.35, min(abs(dir.x), abs(dir.y)) / max(max(abs(dir.x), abs(dir.y)), 0.0001));
    float outlineGuard = 1.0 - smoothstep(0.05, 0.16, lumaMin) * smoothstep(0.28, 0.55, lumaRange) * 0.36;

    // Extra diagonal + wide-span refinement pass for 16x / 32x tiers
    if (uQuality > 1.5) {
      vec3 rgbC = 0.5 * (
        texture2D(uTex, vUv + dir * -0.82).rgb +
        texture2D(uTex, vUv + dir *  0.82).rgb
      );
      float lumaC = luma(rgbC);
      if (lumaC >= lumaMin && lumaC <= lumaMax) {
        edgeFiltered = mix(edgeFiltered, rgbC, 0.28);
      }
      // Diagonal-biased subpixel refinement so orthogonal UI/ink stays needle-sharp
      vec3 subAvg = (rgbN + rgbS + rgbW + rgbE) * 0.16 + (rgbNW + rgbNE + rgbSW + rgbSE) * 0.09;
      float subLuma = luma(subAvg);
      float subFactor = clamp(abs(subLuma - lumaM) / max(lumaRange, 0.001), 0.0, 1.0);
      subFactor = smoothstep(0.0, 1.0, subFactor) * (0.45 + 0.55 * diagWeight);
      edgeFiltered = mix(edgeFiltered, subAvg, subFactor * uSubpixel * 0.32 * outlineGuard);
    } else {
      vec3 subAvg = (rgbN + rgbS + rgbW + rgbE) * 0.25;
      float subFactor = clamp(abs(luma(subAvg) - lumaM) / max(lumaRange, 0.001), 0.0, 1.0);
      edgeFiltered = mix(edgeFiltered, subAvg, subFactor * uSubpixel * 0.20 * (0.5 + 0.5 * diagWeight) * outlineGuard);
    }

    aaColor = mix(rgbM, edgeFiltered, uStrength * outlineGuard);
  }

  // Neighborhood-clamped Contrast-Adaptive Sharpening (restores crisp detail with zero halo ringing)
  if (uSharpen > 0.001) {
    vec3 cMin = min(rgbM, min(min(rgbN, rgbS), min(rgbW, rgbE)));
    vec3 cMax = max(rgbM, max(max(rgbN, rgbS), max(rgbW, rgbE)));
    vec3 blur = (rgbN + rgbS + rgbW + rgbE) * 0.25;
    vec3 detail = aaColor - blur;
    float edgeDamp = 1.0 - smoothstep(0.18, 0.55, lumaRange);
    float inkGuard = mix(0.45, 1.0, smoothstep(0.04, 0.14, lumaMin));
    vec3 sharp = aaColor + detail * (uSharpen * (0.45 + 0.55 * edgeDamp) * inkGuard);
    aaColor = clamp(sharp, cMin, cMax);
  }

  gl_FragColor = vec4(aaColor, 1.0);
}
`;

export class WebGLAntiAliasPass {
  private wrap: HTMLElement;
  private glCanvas: HTMLCanvasElement;
  private gl: WebGLRenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private tex: WebGLTexture | null = null;
  private uTexLoc: WebGLUniformLocation | null = null;
  private uTexelLoc: WebGLUniformLocation | null = null;
  private uStrengthLoc: WebGLUniformLocation | null = null;
  private uSubpixelLoc: WebGLUniformLocation | null = null;
  private uSharpenLoc: WebGLUniformLocation | null = null;
  private uQualityLoc: WebGLUniformLocation | null = null;
  private activeSpec: AntiAliasSpec = ANTI_ALIAS_SPECS.off;
  private ready = false;
  private enabled = false;
  private lastBoxKey = '';

  constructor(wrap: HTMLElement) {
    this.wrap = wrap;
    this.glCanvas = document.createElement('canvas');
    this.glCanvas.className = 'aa-gl-layer';
    this.glCanvas.style.position = 'absolute';
    this.glCanvas.style.left = '0px';
    this.glCanvas.style.top = '0px';
    this.glCanvas.style.width = '100%';
    this.glCanvas.style.height = '100%';
    this.glCanvas.style.pointerEvents = 'none';
    this.glCanvas.style.display = 'none';
    this.glCanvas.style.zIndex = '1';
    this.glCanvas.setAttribute('aria-hidden', 'true');

    // Insert right after the primary game canvas so HUD/overlays stay above it
    const mainCv = wrap.querySelector('#c');
    if (mainCv && mainCv.nextSibling) {
      wrap.insertBefore(this.glCanvas, mainCv.nextSibling);
    } else {
      wrap.appendChild(this.glCanvas);
    }

    this.initWebGL();
  }

  private initWebGL(): void {
    try {
      const gl = (this.glCanvas.getContext('webgl', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: false,
      }) || this.glCanvas.getContext('experimental-webgl')) as WebGLRenderingContext | null;
      if (!gl) return;

      const vs = this.compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
      const fs = this.compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
      if (!vs || !fs) return;

      const prog = gl.createProgram();
      if (!prog) return;
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        gl.deleteProgram(prog);
        return;
      }

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW,
      );

      const posLoc = gl.getAttribLocation(prog, 'aPos');
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

      this.gl = gl;
      this.program = prog;
      this.tex = tex;
      this.uTexLoc = gl.getUniformLocation(prog, 'uTex');
      this.uTexelLoc = gl.getUniformLocation(prog, 'uTexel');
      this.uStrengthLoc = gl.getUniformLocation(prog, 'uStrength');
      this.uSubpixelLoc = gl.getUniformLocation(prog, 'uSubpixel');
      this.uSharpenLoc = gl.getUniformLocation(prog, 'uSharpen');
      this.uQualityLoc = gl.getUniformLocation(prog, 'uQuality');
      this.ready = true;

      if (!this.glCanvas.dataset.ctxHooksAttached) {
        this.glCanvas.dataset.ctxHooksAttached = '1';
        this.glCanvas.addEventListener('webglcontextlost', (ev) => {
          ev.preventDefault();
          this.ready = false;
          this.enabled = false;
          this.glCanvas.style.display = 'none';
        });
        this.glCanvas.addEventListener('webglcontextrestored', () => {
          this.initWebGL();
          if (this.ready && this.activeSpec.tier !== 'off' && this.activeSpec.fxaaStrength > 0) {
            this.enabled = true;
            this.glCanvas.style.display = 'block';
          }
        });
      }
    } catch {
      this.ready = false;
      this.enabled = false;
      this.glCanvas.style.display = 'none';
    }
  }

  private compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  get isActive(): boolean {
    return this.ready && this.enabled;
  }

  configure(spec: AntiAliasSpec, width: number, height: number): boolean {
    this.activeSpec = spec;
    if (!this.ready || spec.tier === 'off' || spec.fxaaStrength <= 0 || (this.gl && this.gl.isContextLost())) {
      this.enabled = false;
      this.glCanvas.style.display = 'none';
      return false;
    }

    this.enabled = true;
    const w = Math.max(1, Math.round(width));
    const h = Math.max(1, Math.round(height));
    if (this.glCanvas.width !== w || this.glCanvas.height !== h) {
      this.glCanvas.width = w;
      this.glCanvas.height = h;
    }
    this.glCanvas.style.display = 'block';
    this.glCanvas.style.imageRendering = 'auto';
    return true;
  }

  present(sourceCanvas: HTMLCanvasElement): void {
    if (!this.enabled || !this.ready || !this.gl || !this.program || !this.tex) return;
    const gl = this.gl;
    if (gl.isContextLost()) {
      this.enabled = false;
      this.ready = false;
      this.glCanvas.style.display = 'none';
      return;
    }

    const w = sourceCanvas.width;
    const h = sourceCanvas.height;
    if (w <= 0 || h <= 0) return;

    try {
      const cssL = sourceCanvas.offsetLeft;
      const cssT = sourceCanvas.offsetTop;
      const cssW = sourceCanvas.clientWidth;
      const cssH = sourceCanvas.clientHeight;
      if (cssW > 0 && cssH > 0) {
        const boxKey = `${cssL},${cssT},${cssW},${cssH}`;
        if (boxKey !== this.lastBoxKey) {
          this.lastBoxKey = boxKey;
          this.glCanvas.style.left = `${cssL}px`;
          this.glCanvas.style.top = `${cssT}px`;
          this.glCanvas.style.width = `${cssW}px`;
          this.glCanvas.style.height = `${cssH}px`;
        }
      }

      if (this.glCanvas.width !== w || this.glCanvas.height !== h) {
        this.glCanvas.width = w;
        this.glCanvas.height = h;
      }

      gl.viewport(0, 0, w, h);
      gl.useProgram(this.program);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sourceCanvas);

      gl.uniform1i(this.uTexLoc, 0);
      gl.uniform2f(this.uTexelLoc, 1 / w, 1 / h);
      gl.uniform1f(this.uStrengthLoc, this.activeSpec.fxaaStrength);
      gl.uniform1f(this.uSubpixelLoc, this.activeSpec.subpixel);
      gl.uniform1f(this.uSharpenLoc, this.activeSpec.sharpen);
      gl.uniform1f(this.uQualityLoc, this.activeSpec.samples);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    } catch {
      this.enabled = false;
      this.glCanvas.style.display = 'none';
    }
  }

  destroy(): void {
    try {
      if (this.gl) {
        if (this.tex) this.gl.deleteTexture(this.tex);
        if (this.program) this.gl.deleteProgram(this.program);
        const lose = this.gl.getExtension('WEBGL_lose_context');
        if (lose) lose.loseContext();
      }
    } catch {
      // ignore cleanup failures
    }
    if (this.glCanvas.parentNode === this.wrap) {
      this.wrap.removeChild(this.glCanvas);
    }
    this.ready = false;
    this.enabled = false;
  }
}
