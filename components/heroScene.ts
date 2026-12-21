export const VERTEX_SHADER = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

export const FRAGMENT_SHADER = `
precision highp float;

varying vec2 vUv;

uniform sampler2D uDayTex;
uniform sampler2D uNightTex;
uniform sampler2D uSkyMask;

uniform vec2 uResolution;      // canvas CSS px
uniform vec2 uTexSize;         // source image px
uniform float uTime;           // seconds
uniform float uNight;          // 0 = day, 1 = night
uniform vec4 uGlassRect;       // x, y, w, h in top-down CSS px
uniform float uGlassRadius;    // border radius in CSS px
uniform float uCellSize;       // lens tile size in CSS px
uniform float uRefraction;     // optical distortion strength
uniform float uShimmer;        // specular shimmer strength
uniform vec2 uPointer;         // pointer in CSS px (top-down)
uniform float uPointerActive;  // 0..1

// Fast smooth hash & value noise for painterly drifting clouds
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.52;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = rot * p * 2.04 + vec2(17.1, 31.7);
    a *= 0.49;
  }
  return v;
}

// Compute cover-fit texture UV (top-left origin = (0,0), anchor 0.22 keeps flame & base framed)
vec2 coverUv(vec2 px) {
  vec2 uv = px / uResolution;
  float canvasAspect = uResolution.x / uResolution.y;
  float texAspect = uTexSize.x / uTexSize.y;
  vec2 scale = vec2(1.0);
  vec2 offset = vec2(0.0);

  if (canvasAspect > texAspect) {
    // Wider canvas: crop top/bottom with upward bias so golden flame has generous sky
    scale.y = texAspect / canvasAspect;
    offset.y = (1.0 - scale.y) * 0.22;
  } else {
    // Taller canvas: crop left/right centered
    scale.x = canvasAspect / texAspect;
    offset.x = (1.0 - scale.x) * 0.5;
  }
  return uv * scale + offset;
}

// Rounded rectangle signed distance (px relative to center)
float sdRoundRect(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + vec2(r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

// Layered painterly cumulus clouds moving smoothly across sky behind Monas
vec3 renderClouds(vec2 px, float skyMask, float nightMix) {
  vec2 uv = px / uResolution;
  float aspect = uResolution.x / uResolution.y;

  // Day & Night base sky gradient harmonized with the painted Monas artwork
  vec3 daySkyTop = vec3(0.115, 0.515, 0.640);
  vec3 daySkyMid = vec3(0.285, 0.665, 0.745);
  vec3 daySkyBot = vec3(0.715, 0.855, 0.825);

  vec3 nightSkyTop = vec3(0.042, 0.132, 0.232);
  vec3 nightSkyMid = vec3(0.092, 0.232, 0.348);
  vec3 nightSkyBot = vec3(0.175, 0.352, 0.465);

  float g1 = smoothstep(0.0, 0.40, uv.y);
  float g2 = smoothstep(0.32, 0.72, uv.y);
  vec3 daySky = mix(mix(daySkyTop, daySkyMid, g1), daySkyBot, g2);
  vec3 nightSky = mix(mix(nightSkyTop, nightSkyMid, g1), nightSkyBot, g2);
  vec3 skyCol = mix(daySky, nightSky, nightMix);

  // Fade cloud density near horizon so skyline integrates naturally
  float band = smoothstep(0.74, 0.26, uv.y) * smoothstep(-0.02, 0.10, uv.y);

  // Back cloud layer (slow drift, soft atmospheric puffs)
  vec2 p1 = vec2((uv.x * aspect) * 1.12 - uTime * 0.018, uv.y * 2.45);
  float c1 = fbm(p1 + vec2(2.4, 0.8));
  float d1 = smoothstep(0.45, 0.70, c1) * band;
  float l1 = fbm(p1 + vec2(-0.08, -0.14));
  float shade1 = clamp((c1 - l1) * 3.2 + 0.60, 0.0, 1.0);

  // Front cloud layer (slightly faster parallax, sculptural Ghibli-style cumulus puffs)
  vec2 p2 = vec2((uv.x * aspect) * 1.62 - uTime * 0.032 + 7.2, uv.y * 2.95 + 1.4);
  float c2 = fbm(p2);
  float d2 = smoothstep(0.49, 0.72, c2) * smoothstep(0.70, 0.16, uv.y);
  float l2 = fbm(p2 + vec2(-0.07, -0.13));
  float shade2 = clamp((c2 - l2) * 3.5 + 0.58, 0.0, 1.0);

  // High airy wisp layer
  vec2 p3 = vec2((uv.x * aspect) * 2.25 - uTime * 0.013 - 3.1, uv.y * 4.2);
  float d3 = smoothstep(0.56, 0.80, fbm(p3)) * smoothstep(0.48, 0.06, uv.y) * 0.44;

  // Painterly cloud colors
  vec3 dayLit = vec3(0.99, 0.97, 0.93);
  vec3 dayMid = vec3(0.76, 0.87, 0.90);
  vec3 nightLit = vec3(0.46, 0.56, 0.69);
  vec3 nightMid = vec3(0.14, 0.23, 0.35);

  vec3 lit = mix(dayLit, nightLit, nightMix);
  vec3 mid = mix(dayMid, nightMid, nightMix);

  // Warm ambient moonlit / golden Monas flame rim on nearby night clouds
  float glowCenter = exp(-pow((uv.x - 0.5) * 3.6, 2.0) - pow((uv.y - 0.26) * 3.8, 2.0));
  lit += vec3(0.24, 0.15, 0.06) * glowCenter * nightMix;

  // Subtle twinkling stars in night mode upper sky
  if (nightMix > 0.01) {
    vec2 sGrid = floor(px / 18.0);
    float sRand = hash(sGrid);
    if (sRand > 0.945) {
      vec2 sLocal = fract(px / 18.0) - 0.5;
      float sDist = length(sLocal);
      float twinkle = 0.55 + 0.45 * sin(uTime * (1.8 + sRand * 3.0) + sRand * 62.0);
      float star = smoothstep(0.14, 0.02, sDist) * twinkle * smoothstep(0.48, 0.06, uv.y);
      skyCol += vec3(0.88, 0.93, 1.0) * star * nightMix * 0.78;
    }
  }

  vec3 col = skyCol;
  col = mix(col, mix(mid, lit, shade1 * 0.85), d1 * 0.74);
  col = mix(col, mix(mid * 0.95, lit * 1.02, shade2), d2 * 0.90);
  col = mix(col, lit, d3 * 0.52);

  // Soft horizon haze so clouds melt naturally behind Jakarta skyline
  float haze = smoothstep(0.44, 0.76, uv.y) * 0.24;
  vec3 hazeCol = mix(vec3(0.68, 0.84, 0.82), vec3(0.18, 0.30, 0.42), nightMix);
  col = mix(col, hazeCol, haze * skyMask);

  return col;
}

// Sample full live hero scene at top-down CSS pixel position
vec3 sampleScene(vec2 px) {
  vec2 clampedPx = clamp(px, vec2(0.0), uResolution);
  vec2 texUv = coverUv(clampedPx);

  vec3 dayCol = texture2D(uDayTex, texUv).rgb;
  vec3 nightCol = texture2D(uNightTex, texUv).rgb;
  vec3 artCol = mix(dayCol, nightCol, uNight);

  float skyMask = texture2D(uSkyMask, texUv).r;
  vec3 col = artCol;
  if (skyMask > 0.0) {
    vec3 cloudCol = renderClouds(clampedPx, skyMask, uNight);
    // Blend animated clouds cleanly BEHIND Monas & Jakarta skyline via feathered sky mask
    col = mix(artCol, mix(artCol, cloudCol, 0.88), skyMask);
  }

  // Subtle vintage paper/film grain matching johnathanmo.com editorial warmth
  float grain = (hash(floor(clampedPx) + vec2(fract(uTime * 0.2) * 0.01)) - 0.5) * 0.032;
  col += grain;

  return clamp(col, 0.0, 1.0);
}

void main() {
  // Convert gl_FragCoord-style bottom-left vUv into top-down CSS px
  vec2 px = vec2(vUv.x, 1.0 - vUv.y) * uResolution;

  vec3 baseCol = sampleScene(px);

  // Glass card bounds
  vec2 glassCenter = uGlassRect.xy + uGlassRect.zw * 0.5;
  vec2 glassHalf = uGlassRect.zw * 0.5;
  vec2 localP = px - glassCenter;
  float sd = sdRoundRect(localP, glassHalf, uGlassRadius);

  if (sd <= 2.0) {
    // Inside or right on border of soft lenticular pebble-glass card
    float insideMask = 1.0 - smoothstep(-0.75, 0.75, sd);

    // Coordinate relative to glass top-left in tile units
    vec2 gLocal = px - uGlassRect.xy;
    vec2 cellUv = fract(gLocal / uCellSize) * 2.0 - 1.0; // -1..1 per pebble lens
    vec2 cellCenterPx = uGlassRect.xy + (floor(gLocal / uCellSize) + 0.5) * uCellSize;

    // Soft rounded pebble lens profile (more circular & organic like johnathanmo.com)
    float radial = length(cellUv);
    float domeDist = clamp(radial, 0.0, 1.35);

    // Smooth lens curve: gentle convex magnification in center + subtle curved rim
    float domeCurve = smoothstep(0.0, 1.0, domeDist);
    float rimBend = pow(domeCurve, 2.0);
    vec2 dir = normalize(cellUv + vec2(0.0001));

    // Optical refraction: smooth inward lens bending without jagged high-frequency noise
    vec2 magnifyPull = -cellUv * (uCellSize * 0.24) * uRefraction;
    vec2 rimRefract = dir * rimBend * (uCellSize * 0.42) * uRefraction;
    vec2 totalDisp = magnifyPull + rimRefract;

    // Soft vertical pull across the slab
    float slabY = (gLocal.y / max(uGlassRect.w, 1.0) - 0.5) * 3.5 * uRefraction;
    totalDisp.y += slabY;

    // Subtle RGB chromatic dispersion along outer lens rim
    vec2 dispR = totalDisp * (1.0 + 0.09 * rimBend);
    vec2 dispG = totalDisp;
    vec2 dispB = totalDisp * (1.0 - 0.09 * rimBend);

    // Soft 4-tap optical blur per lens cell so bright horizon details stay calm behind text
    float softR = 1.65;
    vec2 pR = px + dispR;
    vec2 pG = px + dispG;
    vec2 pB = px + dispB;

    vec3 refractCol;
    refractCol.r = (sampleScene(pR).r * 0.5 + sampleScene(pR + vec2(softR, softR)).r * 0.25 + sampleScene(pR - vec2(softR, softR)).r * 0.25);
    refractCol.g = (sampleScene(pG).g * 0.5 + sampleScene(pG + vec2(-softR, softR)).g * 0.25 + sampleScene(pG + vec2(softR, -softR)).g * 0.25);
    refractCol.b = (sampleScene(pB).b * 0.5 + sampleScene(pB + vec2(softR, -softR)).b * 0.25 + sampleScene(pB + vec2(-softR, softR)).b * 0.25);

    // Blend slightly with the lens center for smooth glassy pebble look
    vec3 tileCore = sampleScene(cellCenterPx);
    refractCol = mix(refractCol, tileCore, 0.26 * (1.0 - domeCurve * 0.6));

    // Balanced crystal-clear glass tone (vivid colors, gentle contrast — not milky & not too dark)
    float lum = dot(refractCol, vec3(0.299, 0.587, 0.114));
    refractCol = mix(vec3(lum), refractCol, 1.22);
    // Very mild highlight roll-off so horizon clouds stay soft while colors stay luminous
    refractCol = refractCol / (1.0 + refractCol * mix(0.14, 0.04, uNight));
    refractCol *= mix(0.95, 0.96, uNight);

    // Subtle organic pebble rim shading (keeps lens droplets distinct without turning muddy grey)
    float pebbleGap = smoothstep(0.68, 1.06, domeDist);
    refractCol *= 1.0 - pebbleGap * 0.14;

    // Gentle diagonal sunlight shimmer across curved pebbles
    vec2 lightDir = normalize(vec2(-0.55, -0.78));
    vec2 surfNormal = normalize(vec2(cellUv.x * rimBend, cellUv.y * rimBend) + vec2(0.0, 0.001));
    float specBase = pow(max(dot(surfNormal, lightDir), 0.0), 5.5);

    float wavePhase = (gLocal.x * 0.0042 + gLocal.y * 0.0058 - uTime * 0.45);
    float shimmerBand = pow(0.5 + 0.5 * sin(wavePhase), 9.0);
    float tileSpec = specBase * (0.08 + 0.22 * shimmerBand) * uShimmer;

    // Soft cursor-reactive glass sheen
    float ptrDist = length(px - uPointer);
    float ptrGlow = exp(-pow(ptrDist / 220.0, 2.0)) * uPointerActive;
    float ptrSpec = ptrGlow * (0.05 + 0.12 * rimBend);

    refractCol += vec3(0.90, 0.95, 1.0) * (tileSpec + ptrSpec);

    // Light translucent teal-slate contrast scrim (keeps white headline crisp & glass airy)
    float scrimGrad = smoothstep(0.0, 1.0, gLocal.y / max(uGlassRect.w, 1.0));
    vec3 scrimCol = mix(vec3(0.08, 0.18, 0.24), vec3(0.03, 0.07, 0.12), uNight);
    float scrimAlpha = mix(0.14, 0.26, scrimGrad) + 0.05 * uNight;
    refractCol = mix(refractCol, scrimCol, scrimAlpha);

    // Delicate crisp glass rim border (subtle, refined edge)
    float outerRim = exp(-pow(sd + 0.8, 2.0) / 1.3);
    float topHighlight = smoothstep(0.35, 0.0, gLocal.y / max(uGlassRect.w, 1.0));
    refractCol += vec3(0.96, 0.99, 1.0) * outerRim * mix(0.20, 0.45, topHighlight);

    baseCol = mix(baseCol, refractCol, insideMask);
  }

  // Subtle top & bottom edge vignette on hero stage
  vec2 norm = px / uResolution;
  float vig = smoothstep(0.0, 0.18, norm.y) * smoothstep(1.0, 0.72, norm.y);
  baseCol *= mix(0.89, 1.0, vig);

  gl_FragColor = vec4(baseCol, 1.0);
}
`;
