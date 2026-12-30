// GPU-accelerated WebGL Anti-Aliasing & Contrast-Adaptive Sharpening post-process pass
// Smooths stair-stepped / pixelated edges on high-DPI and large displays with zero GPU->CPU readback.

export type AntiAliasMode = 'auto' | 'off' | '4x' | '8x' | '16x' | '32x';
export type ActiveAntiAliasTier = 'off' | '4x' | '8x' | '16x' | '32x';
export type PbrShadingMode = 'auto' | 'high' | 'balanced' | 'off';

export interface PbrShaderConfig {
  enabled: boolean;
  quality: number; // 1.0 = balanced/mobile, 2.0 = full/high
  noiseStrength: number;
  normalStrength: number;
  roughnessStrength: number;
  aoStrength: number;
  sssStrength: number;
  fresnelStrength: number;
  bloomStrength: number;
  exposure: number;
  toneMapStrength: number;
  label: string;
}

export interface PbrAtmosphereUniforms {
  sky: [number, number, number];
  horizon: [number, number, number];
  ground: [number, number, number];
  sunCol: [number, number, number];
  sunPos: [number, number];
  iblStrength: number;
  rayStrength: number;
  fogDensity: number;
}

export function resolvePbrShaderConfig(
  mode: PbrShadingMode | undefined,
  graphicsPreset: 'high' | 'low'
): PbrShaderConfig {
  const effective: 'high' | 'balanced' | 'off' =
    mode === 'off'
      ? 'off'
      : mode === 'high'
        ? 'high'
        : mode === 'balanced'
          ? 'balanced'
          : graphicsPreset === 'low'
            ? 'balanced'
            : 'high';

  if (effective === 'off') {
    return {
      enabled: false,
      quality: 0,
      noiseStrength: 0,
      normalStrength: 0,
      roughnessStrength: 0,
      aoStrength: 0,
      sssStrength: 0,
      fresnelStrength: 0,
      bloomStrength: 0,
      exposure: 1.0,
      toneMapStrength: 0,
      label: 'Off (Classic)',
    };
  }

  if (effective === 'balanced') {
    return {
      enabled: true,
      quality: 1.0,
      noiseStrength: 0.018,
      normalStrength: 0.42,
      roughnessStrength: 0.45,
      aoStrength: 0.16,
      sssStrength: 0.16,
      fresnelStrength: 0.18,
      bloomStrength: 0.24,
      exposure: 1.04,
      toneMapStrength: 0.82,
      label: 'Balanced (Mobile)',
    };
  }

  return {
    enabled: true,
    quality: 2.0,
    noiseStrength: 0.024,
    normalStrength: 0.62,
    roughnessStrength: 0.68,
    aoStrength: 0.24,
    sssStrength: 0.24,
    fresnelStrength: 0.28,
    bloomStrength: 0.34,
    exposure: 1.06,
    toneMapStrength: 0.88,
    label: 'Full PBR + ACES (High)',
  };
}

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

// High-quality FXAA 3.11 + CAS + Linear-Space PBR Post-Process Pipeline:
// Procedural FBM Noise, Height-Derived Normal Mapping, Material Roughness, SSAO-lite,
// Subsurface Scattering (SSS), Fresnel Rim Light, Dual-Radius Emissive Bloom, and ACES Filmic Tone Mapping.
const FRAG_SRC = `
precision highp float;
uniform sampler2D uTex;
uniform vec2 uTexel;
uniform float uStrength;
uniform float uSubpixel;
uniform float uSharpen;
uniform float uQuality; // 1.0 = fast 4x/8x, 2.0 = multi-tap 16x/32x
uniform float uPbrEnabled;
uniform float uPbrQuality; // 1.0 = balanced/mobile, 2.0 = full/high
uniform float uTime;
uniform float uNoiseStrength;
uniform float uNormalStrength;
uniform float uRoughnessStrength;
uniform float uAoStrength;
uniform float uSssStrength;
uniform float uFresnelStrength;
uniform float uBloomStrength;
uniform float uExposure;
uniform float uToneMapStrength;
uniform vec3 uIblSky;
uniform vec3 uIblHorizon;
uniform vec3 uIblGround;
uniform vec3 uSunCol;
uniform vec2 uSunPos;
uniform float uIblStrength;
uniform float uRayStrength;
uniform float uFogDensity;
varying vec2 vUv;

float luma(vec3 c) {
  return dot(c, vec3(0.299, 0.587, 0.114));
}

float hash21(vec2 p) {
  vec2 q = fract(p * vec2(123.34, 456.21));
  q += dot(q, q + 45.32);
  return fract(q.x * q.y);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm2(vec2 p) {
  float s = 0.0;
  float a = 0.55;
  s += valueNoise(p) * a; p *= 2.03; a *= 0.5;
  s += valueNoise(p) * a; p *= 2.01; a *= 0.5;
  s += valueNoise(p) * a;
  return s / 0.9625;
}

vec3 toLinear(vec3 c) {
  return pow(max(c, vec3(0.0001)), vec3(2.2));
}

vec3 toSrgb(vec3 c) {
  return pow(max(c, vec3(0.0001)), vec3(1.0 / 2.2));
}

// Narkowicz ACES filmic tone curve with gentle white-point normalization
vec3 acesFilm(vec3 x) {
  const float a = 2.51;
  const float b = 0.03;
  const float c = 2.43;
  const float d = 0.59;
  const float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

vec3 extractEmissive(vec3 c) {
  float l = luma(c);
  float mx = max(c.r, max(c.g, c.b));
  float sat = mx - min(c.r, min(c.g, c.b));
  // Favor saturated bright spells, embers, portals, runes, and lanterns over flat white UI
  float energy = max(l * 0.72, mx * 0.85) + sat * 0.28;
  float gate = smoothstep(0.66, 1.08, energy);
  return toLinear(c) * gate;
}

void main() {
  vec4 centerTex = texture2D(uTex, vUv);
  vec3 rgbM = centerTex.rgb;

  if (uStrength <= 0.001 && uPbrEnabled <= 0.5) {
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

  if (uStrength > 0.001 && lumaRange >= max(0.0312, lumaMax * 0.085)) {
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

    float diagWeight = smoothstep(0.0, 0.35, min(abs(dir.x), abs(dir.y)) / max(max(abs(dir.x), abs(dir.y)), 0.0001));
    float outlineGuard = 1.0 - smoothstep(0.05, 0.16, lumaMin) * smoothstep(0.28, 0.55, lumaRange) * 0.36;

    if (uQuality > 1.5) {
      vec3 rgbC = 0.5 * (
        texture2D(uTex, vUv + dir * -0.82).rgb +
        texture2D(uTex, vUv + dir *  0.82).rgb
      );
      float lumaC = luma(rgbC);
      if (lumaC >= lumaMin && lumaC <= lumaMax) {
        edgeFiltered = mix(edgeFiltered, rgbC, 0.28);
      }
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
  if (uStrength > 0.001 && uSharpen > 0.001) {
    vec3 cMin = min(rgbM, min(min(rgbN, rgbS), min(rgbW, rgbE)));
    vec3 cMax = max(rgbM, max(max(rgbN, rgbS), max(rgbW, rgbE)));
    vec3 blur = (rgbN + rgbS + rgbW + rgbE) * 0.25;
    vec3 detail = aaColor - blur;
    float edgeDamp = 1.0 - smoothstep(0.18, 0.55, lumaRange);
    float inkGuard = mix(0.45, 1.0, smoothstep(0.04, 0.14, lumaMin));
    vec3 sharp = aaColor + detail * (uSharpen * (0.45 + 0.55 * edgeDamp) * inkGuard);
    aaColor = clamp(sharp, cMin, cMax);
  }

  if (uPbrEnabled <= 0.5) {
    gl_FragColor = vec4(aaColor, 1.0);
    return;
  }

  // ---------------- LINEAR-SPACE PBR POST-PROCESS PIPELINE ----------------
  vec3 linBase = toLinear(aaColor);
  vec2 pxCoord = vUv / max(uTexel, vec2(0.00001));

  // Protect ultra-crisp UI text & deep dark ink outlines from excessive warping
  float chroma = max(aaColor.r, max(aaColor.g, aaColor.b)) - min(aaColor.r, min(aaColor.g, aaColor.b));
  float uiTextGuard = 1.0 - smoothstep(0.68, 0.94, lumaM) * (1.0 - smoothstep(0.08, 0.25, chroma)) * 0.72;
  float inkProtect = smoothstep(0.015, 0.11, lumaM);

  // 1. Procedural surface noise (multi-octave FBM + subtle micro-dither grain across everything)
  float fbmTex = fbm2(pxCoord * 0.085 + vec2(3.7, 9.2));
  float microGrain = hash21(pxCoord + fract(uTime * 0.37) * 53.1) - 0.5;
  float grainDelta = ((fbmTex - 0.5) * 1.15 + microGrain * 0.55) * uNoiseStrength * uiTextGuard;
  linBase = max(linBase * (1.0 + grainDelta * 1.8) + grainDelta * 0.018, vec3(0.0));

  // 2. Height-derived tangent-space Normal Mapping (Sobel finite difference + procedural micro-bump)
  float bumpEps = 0.012 * (fbm2((pxCoord + vec2(1.0, 0.0)) * 0.14) - fbm2((pxCoord - vec2(1.0, 0.0)) * 0.14));
  float bumpEpsY = 0.012 * (fbm2((pxCoord + vec2(0.0, 1.0)) * 0.14) - fbm2((pxCoord - vec2(0.0, 1.0)) * 0.14));
  float dX = ((lumaNE + 2.0 * lumaE + lumaSE) - (lumaNW + 2.0 * lumaW + lumaSW)) * 0.55 + bumpEps * 1.8;
  float dY = ((lumaSW + 2.0 * lumaS + lumaSE) - (lumaNW + 2.0 * lumaN + lumaNE)) * 0.55 + bumpEpsY * 1.8;
  // Clamp extreme UI-font normal spikes while preserving armor/stone/character bevel relief
  float normClamp = 0.65 * uiTextGuard;
  vec2 nGrad = clamp(vec2(-dX, -dY) * (2.6 * uNormalStrength), vec2(-normClamp), vec2(normClamp));
  vec3 N = normalize(vec3(nGrad.x, nGrad.y, 1.0));

  // Unified top-left key light aligned with Gear & Grave orthographic sun/sky direction
  vec3 L = normalize(vec3(-0.56, -0.60, 0.57));
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 H = normalize(L + V);

  float ndotl = max(dot(N, L), 0.0);
  float reliefShade = (ndotl - 0.57) * 0.26 * uNormalStrength * inkProtect * uiTextGuard;
  linBase = max(linBase * (1.0 + reliefShade), vec3(0.0));

  // 3. Material-aware Roughness estimation & Blinn-Phong micro-specular highlights
  float metallicHint = smoothstep(0.14, 0.48, chroma) * 0.45 + smoothstep(0.32, 0.78, lumaM) * 0.35;
  float roughness = clamp(0.84 - metallicHint * 0.56 + (fbmTex - 0.5) * 0.36, 0.12, 0.96);
  float smoothness = 1.0 - roughness;
  float specPow = mix(6.0, 44.0, smoothness * smoothness);
  float ndoth = max(dot(N, H), 0.0);
  float specMask = pow(max(ndoth, 0.0001), specPow) * smoothness * uRoughnessStrength * inkProtect * uiTextGuard;
  vec3 specTint = mix(vec3(0.86, 0.92, 1.0), linBase * 1.45 + vec3(0.25), clamp(chroma * 1.4, 0.0, 0.75));
  linBase += specTint * specMask * 0.19;

  // 4. Screen-Space Ambient Occlusion (SSAO-lite multi-radius contact cavity darkening)
  float aoSum = 0.0;
  vec2 rA = uTexel * 2.5;
  aoSum += max(0.0, luma(texture2D(uTex, vUv + vec2( rA.x, 0.0)).rgb) - lumaM);
  aoSum += max(0.0, luma(texture2D(uTex, vUv + vec2(-rA.x, 0.0)).rgb) - lumaM);
  aoSum += max(0.0, luma(texture2D(uTex, vUv + vec2(0.0,  rA.y)).rgb) - lumaM);
  aoSum += max(0.0, luma(texture2D(uTex, vUv + vec2(0.0, -rA.y)).rgb) - lumaM);
  float aoDiv = 4.0;
  if (uPbrQuality > 1.5) {
    vec2 rB = uTexel * 4.5;
    aoSum += max(0.0, luma(texture2D(uTex, vUv + vec2( rB.x,  rB.y)).rgb) - lumaM) * 0.75;
    aoSum += max(0.0, luma(texture2D(uTex, vUv + vec2(-rB.x,  rB.y)).rgb) - lumaM) * 0.75;
    aoSum += max(0.0, luma(texture2D(uTex, vUv + vec2( rB.x, -rB.y)).rgb) - lumaM) * 0.75;
    aoSum += max(0.0, luma(texture2D(uTex, vUv + vec2(-rB.x, -rB.y)).rgb) - lumaM) * 0.75;
    aoDiv = 7.0;
  }
  float occ = clamp((aoSum / aoDiv) * 2.6, 0.0, 1.0);
  float aoFactor = 1.0 - occ * uAoStrength * uiTextGuard * (0.45 + 0.55 * inkProtect);
  linBase *= max(0.68, aoFactor);

  // 5. Subsurface Scattering (SSS) wrap illumination on lit organic/translucent midtones
  float backWrap = pow(max(clamp(dot(-N, L) * 0.65 + 0.35, 0.0, 1.0), 0.0001), 2.4);
  float midtoneMask = smoothstep(0.08, 0.28, lumaM) * (1.0 - smoothstep(0.68, 0.94, lumaM));
  float warmBias = smoothstep(-0.08, 0.24, aaColor.r - aaColor.b);
  vec3 sssTint = mix(vec3(0.28, 0.72, 0.85), vec3(1.05, 0.54, 0.28), warmBias);
  float sssWeight = backWrap * midtoneMask * smoothstep(0.05, 0.35, chroma) * uSssStrength * uiTextGuard;
  linBase += sssTint * (linBase + 0.04) * sssWeight * 0.32;

  // 6. Fresnel Rim Light (cool key-side sky rim + subtle warm bounce opposite rim)
  float fresnel = pow(max(clamp(1.0 - max(N.z, 0.0), 0.0, 1.0), 0.0001), 2.6);
  float keySide = smoothstep(-0.2, 0.6, dot(normalize(vec2(N.x, N.y) + vec2(0.0001)), normalize(L.xy)));
  vec3 rimCol = mix(vec3(0.95, 0.72, 0.45), vec3(0.56, 0.82, 1.05), keySide);
  float rimMask = fresnel * smoothness * (0.4 + 0.6 * smoothstep(0.06, 0.32, lumaRange)) * uFresnelStrength * uiTextGuard;
  linBase += rimCol * rimMask * 0.48;

  // 7. Dual-Radius HDR Emissive Bloom (tight + wide Gaussian halo on spells, fire, portals, runes)
  if (uBloomStrength > 0.001) {
    vec3 bTight = vec3(0.0);
    vec2 bt = uTexel * 2.4;
    bTight += extractEmissive(texture2D(uTex, vUv + vec2( bt.x,  0.0)).rgb);
    bTight += extractEmissive(texture2D(uTex, vUv + vec2(-bt.x,  0.0)).rgb);
    bTight += extractEmissive(texture2D(uTex, vUv + vec2( 0.0,  bt.y)).rgb);
    bTight += extractEmissive(texture2D(uTex, vUv + vec2( 0.0, -bt.y)).rgb);
    bTight *= 0.25;

    vec3 bWide = vec3(0.0);
    vec2 bw = uTexel * 5.8;
    bWide += extractEmissive(texture2D(uTex, vUv + vec2( bw.x,  bw.y)).rgb);
    bWide += extractEmissive(texture2D(uTex, vUv + vec2(-bw.x,  bw.y)).rgb);
    bWide += extractEmissive(texture2D(uTex, vUv + vec2( bw.x, -bw.y)).rgb);
    bWide += extractEmissive(texture2D(uTex, vUv + vec2(-bw.x, -bw.y)).rgb);
    if (uPbrQuality > 1.5) {
      vec2 bFar = uTexel * 10.5;
      bWide += extractEmissive(texture2D(uTex, vUv + vec2( bFar.x,  0.0)).rgb) * 0.6;
      bWide += extractEmissive(texture2D(uTex, vUv + vec2(-bFar.x,  0.0)).rgb) * 0.6;
      bWide += extractEmissive(texture2D(uTex, vUv + vec2( 0.0,  bFar.y)).rgb) * 0.6;
      bWide += extractEmissive(texture2D(uTex, vUv + vec2( 0.0, -bFar.y)).rgb) * 0.6;
      bWide *= 1.0 / 6.4;
    } else {
      bWide *= 0.25;
    }

    vec3 bloomSum = (bTight * 0.62 + bWide * 0.56) * uBloomStrength;
    // Softly spare crisp white text from blooming into a haze
    linBase += bloomSum * (0.45 + 0.55 * uiTextGuard);
  }

  // 7b. Image-Based Lighting (IBL) — spherical hemisphere irradiance & prefiltered env specular
  vec3 reflDir = normalize(reflect(-V, N));
  float upMix = clamp(reflDir.y * 0.5 + 0.5, 0.0, 1.0);
  vec3 envUpper = mix(uIblHorizon, uIblSky, pow(max(upMix, 0.0001), 0.72));
  vec3 envLower = mix(uIblGround, uIblHorizon, clamp(upMix * 2.0, 0.0, 1.0));
  vec3 iblEnv = mix(envLower, envUpper, smoothstep(0.32, 0.68, upMix));
  float nUp = clamp(N.y * -0.5 + 0.5, 0.0, 1.0);
  vec3 iblDiffuse = mix(uIblGround, mix(uIblHorizon, uIblSky, nUp), nUp);
  float iblMask = uIblStrength * inkProtect * uiTextGuard;
  linBase += iblDiffuse * linBase * (iblMask * 0.34);
  linBase += iblEnv * (fresnel * smoothness * iblMask * 0.44);

  // 7c. GPU Crepuscular Rays (radial volumetric light-shaft march toward sky aperture)
  if (uRayStrength > 0.005) {
    vec2 toSun = uSunPos - vUv;
    float sunDist = length(toSun);
    vec2 rayStep = toSun * (1.0 / (uPbrQuality > 1.5 ? 10.0 : 6.0));
    vec2 sampleUv = vUv;
    float shaftAccum = 0.0;
    float decay = 1.0;
    int taps = uPbrQuality > 1.5 ? 10 : 6;
    for (int i = 0; i < 10; i++) {
      if (i >= taps) break;
      sampleUv += rayStep * 0.42;
      vec3 sCol = texture2D(uTex, clamp(sampleUv, vec2(0.001), vec2(0.999))).rgb;
      float sLum = smoothstep(0.32, 0.92, luma(sCol));
      // Blend open sky aperture weighting with real scene bright-pass occlusion
      shaftAccum += (sLum * 0.78 + 0.22) * decay;
      decay *= 0.84;
    }
    shaftAccum /= float(taps);
    float radialAtten = exp(-sunDist * 1.45);
    float upperBias = smoothstep(1.05, 0.05, vUv.y);
    float rayAmt = shaftAccum * radialAtten * (0.35 + 0.65 * upperBias) * uRayStrength * (0.55 + 0.45 * uiTextGuard);
    linBase += uSunCol * rayAmt * 0.26;
  }

  // 7d. Rayleigh Scattering Aerial Perspective (subtle horizon optical-depth haze)
  if (uFogDensity > 0.005) {
    float edgeDist = clamp(length((vUv - vec2(0.5, 0.54)) * vec2(1.18, 1.32)), 0.0, 1.0);
    float skyWeight = smoothstep(0.75, 0.0, vUv.y) * 0.45;
    float haze = clamp((pow(edgeDist, 2.15) * 0.65 + skyWeight * 0.45) * uFogDensity * uiTextGuard, 0.0, 0.34);
    vec3 scatterCol = mix(uIblHorizon, uIblSky, smoothstep(0.6, 0.0, vUv.y));
    linBase = mix(linBase, max(linBase * 0.82, scatterCol * 0.52), haze * 0.52);
  }

  // 8. ACES Filmic Tone Mapping + calibrated white-point & sRGB encoding
  vec3 exposed = max(linBase * uExposure, vec3(0.0));
  vec3 mapped = clamp(acesFilm(exposed) * 1.12, 0.0, 1.0);
  vec3 finalLin = mix(clamp(exposed, 0.0, 1.0), mapped, uToneMapStrength);
  vec3 finalSrgb = clamp(toSrgb(finalLin), 0.0, 1.0);

  gl_FragColor = vec4(finalSrgb, 1.0);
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
  private uPbrEnabledLoc: WebGLUniformLocation | null = null;
  private uPbrQualityLoc: WebGLUniformLocation | null = null;
  private uTimeLoc: WebGLUniformLocation | null = null;
  private uNoiseStrengthLoc: WebGLUniformLocation | null = null;
  private uNormalStrengthLoc: WebGLUniformLocation | null = null;
  private uRoughnessStrengthLoc: WebGLUniformLocation | null = null;
  private uAoStrengthLoc: WebGLUniformLocation | null = null;
  private uSssStrengthLoc: WebGLUniformLocation | null = null;
  private uFresnelStrengthLoc: WebGLUniformLocation | null = null;
  private uBloomStrengthLoc: WebGLUniformLocation | null = null;
  private uExposureLoc: WebGLUniformLocation | null = null;
  private uToneMapStrengthLoc: WebGLUniformLocation | null = null;
  private uIblSkyLoc: WebGLUniformLocation | null = null;
  private uIblHorizonLoc: WebGLUniformLocation | null = null;
  private uIblGroundLoc: WebGLUniformLocation | null = null;
  private uSunColLoc: WebGLUniformLocation | null = null;
  private uSunPosLoc: WebGLUniformLocation | null = null;
  private uIblStrengthLoc: WebGLUniformLocation | null = null;
  private uRayStrengthLoc: WebGLUniformLocation | null = null;
  private uFogDensityLoc: WebGLUniformLocation | null = null;
  private activeSpec: AntiAliasSpec = ANTI_ALIAS_SPECS.off;
  private activePbr: PbrShaderConfig = resolvePbrShaderConfig('auto', 'high');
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
      this.uPbrEnabledLoc = gl.getUniformLocation(prog, 'uPbrEnabled');
      this.uPbrQualityLoc = gl.getUniformLocation(prog, 'uPbrQuality');
      this.uTimeLoc = gl.getUniformLocation(prog, 'uTime');
      this.uNoiseStrengthLoc = gl.getUniformLocation(prog, 'uNoiseStrength');
      this.uNormalStrengthLoc = gl.getUniformLocation(prog, 'uNormalStrength');
      this.uRoughnessStrengthLoc = gl.getUniformLocation(prog, 'uRoughnessStrength');
      this.uAoStrengthLoc = gl.getUniformLocation(prog, 'uAoStrength');
      this.uSssStrengthLoc = gl.getUniformLocation(prog, 'uSssStrength');
      this.uFresnelStrengthLoc = gl.getUniformLocation(prog, 'uFresnelStrength');
      this.uBloomStrengthLoc = gl.getUniformLocation(prog, 'uBloomStrength');
      this.uExposureLoc = gl.getUniformLocation(prog, 'uExposure');
      this.uToneMapStrengthLoc = gl.getUniformLocation(prog, 'uToneMapStrength');
      this.uIblSkyLoc = gl.getUniformLocation(prog, 'uIblSky');
      this.uIblHorizonLoc = gl.getUniformLocation(prog, 'uIblHorizon');
      this.uIblGroundLoc = gl.getUniformLocation(prog, 'uIblGround');
      this.uSunColLoc = gl.getUniformLocation(prog, 'uSunCol');
      this.uSunPosLoc = gl.getUniformLocation(prog, 'uSunPos');
      this.uIblStrengthLoc = gl.getUniformLocation(prog, 'uIblStrength');
      this.uRayStrengthLoc = gl.getUniformLocation(prog, 'uRayStrength');
      this.uFogDensityLoc = gl.getUniformLocation(prog, 'uFogDensity');
      this.ready = true;
      this.precompile();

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
          const shouldRun =
            (this.activeSpec.tier !== 'off' && this.activeSpec.fxaaStrength > 0) ||
            this.activePbr.enabled;
          if (this.ready && shouldRun) {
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

  /** Warm up the WebGL shader pipeline during load with a 2x2 dummy draw to prevent first-frame stutter. */
  precompile(): void {
    if (!this.ready || !this.gl || !this.program || !this.tex) return;
    const gl = this.gl;
    try {
      const dummy = new Uint8Array([
        64, 72, 92, 255, 110, 122, 148, 255,
        88, 96, 120, 255, 140, 152, 178, 255,
      ]);
      gl.viewport(0, 0, 2, 2);
      gl.useProgram(this.program);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 2, 2, 0, gl.RGBA, gl.UNSIGNED_BYTE, dummy);
      gl.uniform1i(this.uTexLoc, 0);
      gl.uniform2f(this.uTexelLoc, 0.5, 0.5);
      gl.uniform1f(this.uStrengthLoc, 0.8);
      gl.uniform1f(this.uSubpixelLoc, 0.6);
      gl.uniform1f(this.uSharpenLoc, 0.16);
      gl.uniform1f(this.uQualityLoc, 2.0);
      gl.uniform1f(this.uPbrEnabledLoc, 1.0);
      gl.uniform1f(this.uPbrQualityLoc, 2.0);
      gl.uniform1f(this.uTimeLoc, 0.0);
      gl.uniform1f(this.uNoiseStrengthLoc, 0.02);
      gl.uniform1f(this.uNormalStrengthLoc, 0.5);
      gl.uniform1f(this.uRoughnessStrengthLoc, 0.5);
      gl.uniform1f(this.uAoStrengthLoc, 0.2);
      gl.uniform1f(this.uSssStrengthLoc, 0.2);
      gl.uniform1f(this.uFresnelStrengthLoc, 0.2);
      gl.uniform1f(this.uBloomStrengthLoc, 0.25);
      gl.uniform1f(this.uExposureLoc, 1.05);
      gl.uniform1f(this.uToneMapStrengthLoc, 0.85);
      gl.uniform3f(this.uIblSkyLoc, 0.11, 0.22, 0.46);
      gl.uniform3f(this.uIblHorizonLoc, 0.42, 0.56, 0.76);
      gl.uniform3f(this.uIblGroundLoc, 0.24, 0.20, 0.17);
      gl.uniform3f(this.uSunColLoc, 1.0, 0.88, 0.68);
      gl.uniform2f(this.uSunPosLoc, 0.22, 0.14);
      gl.uniform1f(this.uIblStrengthLoc, 0.2);
      gl.uniform1f(this.uRayStrengthLoc, 0.22);
      gl.uniform1f(this.uFogDensityLoc, 0.18);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.flush();
    } catch {
      // safe no-op if context busy during init
    }
  }

  get isActive(): boolean {
    return this.ready && this.enabled;
  }

  configure(spec: AntiAliasSpec, width: number, height: number, pbrConfig?: PbrShaderConfig): boolean {
    this.activeSpec = spec;
    if (pbrConfig) this.activePbr = pbrConfig;
    const aaActive = spec.tier !== 'off' && spec.fxaaStrength > 0;
    const pbrActive = this.activePbr.enabled;
    if (!this.ready || (!aaActive && !pbrActive) || (this.gl && this.gl.isContextLost())) {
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
    this.glCanvas.style.imageRendering = aaActive ? 'auto' : 'pixelated';
    return true;
  }

  present(sourceCanvas: HTMLCanvasElement, timeSec = 0, atmo?: PbrAtmosphereUniforms): void {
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

      const aaActive = this.activeSpec.tier !== 'off' && this.activeSpec.fxaaStrength > 0;
      const pbr = this.activePbr;

      gl.viewport(0, 0, w, h);
      gl.useProgram(this.program);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sourceCanvas);

      gl.uniform1i(this.uTexLoc, 0);
      gl.uniform2f(this.uTexelLoc, 1 / w, 1 / h);
      gl.uniform1f(this.uStrengthLoc, aaActive ? this.activeSpec.fxaaStrength : 0);
      gl.uniform1f(this.uSubpixelLoc, aaActive ? this.activeSpec.subpixel : 0);
      gl.uniform1f(this.uSharpenLoc, aaActive ? this.activeSpec.sharpen : 0);
      gl.uniform1f(this.uQualityLoc, this.activeSpec.samples);

      gl.uniform1f(this.uPbrEnabledLoc, pbr.enabled ? 1 : 0);
      gl.uniform1f(this.uPbrQualityLoc, pbr.quality);
      gl.uniform1f(this.uTimeLoc, timeSec);
      gl.uniform1f(this.uNoiseStrengthLoc, pbr.noiseStrength);
      gl.uniform1f(this.uNormalStrengthLoc, pbr.normalStrength);
      gl.uniform1f(this.uRoughnessStrengthLoc, pbr.roughnessStrength);
      gl.uniform1f(this.uAoStrengthLoc, pbr.aoStrength);
      gl.uniform1f(this.uSssStrengthLoc, pbr.sssStrength);
      gl.uniform1f(this.uFresnelStrengthLoc, pbr.fresnelStrength);
      gl.uniform1f(this.uBloomStrengthLoc, pbr.bloomStrength);
      gl.uniform1f(this.uExposureLoc, pbr.exposure);
      gl.uniform1f(this.uToneMapStrengthLoc, pbr.toneMapStrength);

      const sky = atmo?.sky || [0.11, 0.22, 0.46];
      const horizon = atmo?.horizon || [0.42, 0.56, 0.76];
      const ground = atmo?.ground || [0.24, 0.20, 0.17];
      const sunCol = atmo?.sunCol || [1.0, 0.88, 0.68];
      const sunPos = atmo?.sunPos || [0.22, 0.14];
      gl.uniform3f(this.uIblSkyLoc, sky[0], sky[1], sky[2]);
      gl.uniform3f(this.uIblHorizonLoc, horizon[0], horizon[1], horizon[2]);
      gl.uniform3f(this.uIblGroundLoc, ground[0], ground[1], ground[2]);
      gl.uniform3f(this.uSunColLoc, sunCol[0], sunCol[1], sunCol[2]);
      gl.uniform2f(this.uSunPosLoc, sunPos[0], sunPos[1]);
      gl.uniform1f(this.uIblStrengthLoc, atmo?.iblStrength ?? 0.2);
      gl.uniform1f(this.uRayStrengthLoc, atmo?.rayStrength ?? 0.22);
      gl.uniform1f(this.uFogDensityLoc, atmo?.fogDensity ?? 0.18);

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
