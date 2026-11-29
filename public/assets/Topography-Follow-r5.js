import{r as ee,j as Ct}from"./index-FollowLightfall-r5.js";const uo=.32,Lt=9,he=.05,ze=160,Te=1.7,Me=.45,lo=2.8,Ue=4,At=4,be=256,ke=48,et=2e5,co=[-.81,.58,-.02],Dt={forward:[0,1],backward:[0,-1],left:[-1,0],right:[1,0]},fo=["lift","trace","light"],so={plus:0,dots:1},mo=1.25,He=`
precision highp float;
precision highp int;

uniform float uFrequency;
uniform vec2 uMorph;
uniform sampler2D uSculpt;
uniform float uSculptOn;
uniform vec4 uPulses[${Ue}];
uniform vec3 uEye;
uniform vec3 uForward;
uniform vec3 uNear;

uint lattice(ivec2 p) {
  uvec2 q = uvec2(p + 1073741824);
  uint h = q.x * 2654435761u + q.y * 2246822519u;
  h = (h ^ (h >> 15u)) * 739982445u;
  h = (h ^ (h >> 12u)) * 695872825u;
  return h ^ (h >> 15u);
}

float corner(ivec2 c, vec2 f) {
  uint h = lattice(c);
  vec2 g = vec2(float(h & 65535u), float(h >> 16u)) / 32767.5 - 1.0;
  return dot(g, f);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = p - i;
  ivec2 c = ivec2(i);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = corner(c, f);
  float b = corner(c + ivec2(1, 0), f - vec2(1.0, 0.0));
  float d = corner(c + ivec2(0, 1), f - vec2(0.0, 1.0));
  float e = corner(c + ivec2(1, 1), f - vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(d, e, u.x), u.y);
}

vec2 octave(vec2 p, vec2 shift) {
  return vec2(1.6 * p.x - 1.2 * p.y, 1.2 * p.x + 1.6 * p.y) + shift;
}

float relief(vec2 t) {
  vec2 p = t * uFrequency;
  vec2 w = vec2(noise(p * 0.42 + uMorph), noise(p * 0.42 - uMorph.yx + vec2(5.2, 1.3)));
  p += w * 0.8;
  float n = noise(p) * 0.55;
  p = octave(p, vec2(7.1, 3.7));
  n += noise(p) * 0.15;
  p = octave(p, vec2(1.9, 8.3));
  n += noise(p) * 0.04;
  float s = log(1.0 + exp(7.0 * (3.0 * n + 0.05))) / 7.0;
  return s * s * 1.4 + 0.1 * n;
}

float swell(vec2 t) {
  float lift = 0.0;
  for (int i = 0; i < ${Ue}; i++) {
    vec4 p = uPulses[i];
    if (p.w <= 0.0) continue;
    float x = (length(t - p.xy) - p.z) / (0.28 + p.z * 0.05);
    lift += exp(-x * x) * p.w;
  }
  return lift;
}

vec4 sculpted(vec2 t) {
  return uSculptOn > 0.5 ? textureLod(uSculpt, t / ${ke}.0, 0.0) : vec4(0.0);
}

float settle(vec2 world) {
  float depth = dot(vec3(world.x, 0.0, world.y) - uEye, uForward);
  float x = clamp((depth - uNear.x) / max(uNear.y - uNear.x, 1e-3), 0.0, 1.0);
  return mix(uNear.z, 1.0, x * x * x * (x * (x * 6.0 - 15.0) + 10.0));
}
`,ho=`#version 300 es
${He}
uniform ivec2 uBase;
uniform float uCell;
uniform float uDetail;
layout(location = 0) out vec4 outField;
layout(location = 1) out vec4 outHeight;

void main() {
  vec2 t = vec2(uBase + ivec2(gl_FragCoord.xy)) * uCell;
  vec4 carved = sculpted(t);
  float ring = swell(t);
  float ground = relief(t) + carved.r + ring * 0.14;
  vec2 dp = t * uFrequency * 5.0 + vec2(13.1, 4.7);
  float fine = noise(dp) * 0.6 + noise(octave(dp, vec2(2.3, 6.1))) * 0.3;
  outField = vec4(carved.g, ring, ground, carved.r);
  outHeight = vec4(ground + uDetail * 0.1 * fine, 0.0, 0.0, 1.0);
}`,vo=n=>`#version 300 es
#define BAKED ${n?1:0}
${He}
uniform sampler2D uField;
uniform ivec2 uOrigin;
uniform ivec2 uCamCell;
uniform vec2 uCamFrac;
uniform float uCell;
uniform int uStride;
uniform float uHeight;
uniform mat4 uViewProj;
out vec2 vTexel;
out vec2 vTerrain;
out float vDepth;
out float vLift;
out vec3 vNormal;

float ground(vec2 t) {
  return relief(t) + swell(t) * 0.14;
}

void main() {
  ivec2 step = ivec2(gl_VertexID >> 1, gl_InstanceID + (gl_VertexID & 1)) * uStride;
  ivec2 local = uOrigin + step;
  vec2 terrain = vec2(local + uCamCell) * uCell;
  vec2 world = vec2(local) * uCell - uCamFrac;
  float k = settle(world);
#if BAKED
  ivec2 texel = step + 2;
  vec4 c = texelFetch(uField, texel, 0);
  vec4 l = texelFetch(uField, texel - ivec2(1, 0), 0);
  vec4 r = texelFetch(uField, texel + ivec2(1, 0), 0);
  vec4 d = texelFetch(uField, texel - ivec2(0, 1), 0);
  vec4 u = texelFetch(uField, texel + ivec2(0, 1), 0);
  float h = (c.b - c.a) * k + c.a;
  float dx = (l.b - l.a - r.b + r.a) * k + l.a - r.a;
  float dz = (d.b - d.a - u.b + u.a) * k + d.a - u.a;
  vNormal = vec3(dx * uHeight / (2.0 * uCell), 1.0, dz * uHeight / (2.0 * uCell));
  vTexel = vec2(texel) + 0.5;
#else
  float h = ground(terrain) * k;
  float hx = ground(terrain + vec2(0.04, 0.0)) * k;
  float hz = ground(terrain + vec2(0.0, 0.04)) * k;
  vNormal = vec3((h - hx) * uHeight / 0.04, 1.0, (h - hz) * uHeight / 0.04);
  vTexel = vec2(0.0);
#endif
  vec4 clip = uViewProj * vec4(world.x, h * uHeight, world.y, 1.0);
  gl_Position = clip;
  vTerrain = terrain;
  vDepth = clip.w;
  vLift = h * uHeight;
}`,po=n=>`#version 300 es
#define BAKED ${n?1:0}
${He}
uniform sampler2D uField;
uniform highp sampler2D uHeightField;
uniform float uDetail;
uniform float uLines;
uniform float uLineWidth;
uniform float uMajor;
uniform vec3 uColor;
uniform float uBrightness;
uniform vec2 uFade;
uniform vec3 uFocus;
uniform vec4 uHeat;
uniform vec4 uLamp;
uniform vec4 uTrace;
uniform vec3 uSun;
uniform float uRefDepth;
uniform float uReveal;
uniform float uLightMode;
uniform float uOpacity;
uniform vec4 uGlitch[3];
uniform float uGlitchSeed;
uniform float uPixel;
in vec2 vTexel;
in vec2 vTerrain;
in float vDepth;
in float vLift;
in vec3 vNormal;
out vec4 outColor;

float smoother(float x) {
  x = clamp(x, 0.0, 1.0);
  return x * x * x * (x * (x * 6.0 - 15.0) + 10.0);
}

float stroke(float dist, float width, float soft, float density, float crowd) {
  float cover = max(0.0, min(min(width, soft), 0.5 * (width + soft) - dist)) / soft;
  return mix(cover, min(width * density, 1.0) * 0.6, crowd);
}

float sampleHeight(vec2 coord, out vec2 slope) {
  vec2 u = coord - 0.5;
  vec2 i = floor(u + 0.5);
  vec2 f = u - i;
  vec3 wx = vec3(0.5 * (0.5 - f.x) * (0.5 - f.x), 0.75 - f.x * f.x, 0.5 * (0.5 + f.x) * (0.5 + f.x));
  vec3 wy = vec3(0.5 * (0.5 - f.y) * (0.5 - f.y), 0.75 - f.y * f.y, 0.5 * (0.5 + f.y) * (0.5 + f.y));
  vec3 dx = vec3(f.x - 0.5, -2.0 * f.x, 0.5 + f.x);
  vec3 dy = vec3(f.y - 0.5, -2.0 * f.y, 0.5 + f.y);
  ivec2 base = ivec2(i) - 1;
  float total = 0.0;
  slope = vec2(0.0);
  for (int y = 0; y < 3; y++) {
    float a = texelFetch(uHeightField, base + ivec2(0, y), 0).r;
    float b = texelFetch(uHeightField, base + ivec2(1, y), 0).r;
    float c = texelFetch(uHeightField, base + ivec2(2, y), 0).r;
    float row = a * wx.x + b * wx.y + c * wx.z;
    total += row * wy[y];
    slope += vec2((a * dx.x + b * dx.y + c * dx.z) * wy[y], row * dy[y]);
  }
  return total;
}

void main() {
  float py = gl_FragCoord.y / uPixel;
  float shift = 0.0;
  float split = 0.0;
  for (int i = 0; i < 3; i++) {
    if (py >= uGlitch[i].x && py < uGlitch[i].y) {
      shift = uGlitch[i].z * uPixel;
      split = uGlitch[i].w * uPixel;
    }
  }
  vec2 spot = vTerrain - dFdx(vTerrain) * shift;
#if BAKED
  vec2 ex = dFdx(vTexel);
  vec2 ey = dFdy(vTexel);
  vec2 coord = vTexel - ex * shift;
  vec2 slope;
  float h = sampleHeight(coord, slope);
  vec4 field = texture(uField, coord / vec2(textureSize(uField, 0)));
  float trail = field.r;
  float ring = field.g;
  float gx = dot(slope, ex) * uLines;
  float gy = dot(slope, ey) * uLines;
#else
  vec2 dp = spot * uFrequency * 5.0 + vec2(13.1, 4.7);
  float ring = swell(spot);
  float h = relief(spot) + ring * 0.14 + uDetail * 0.1 * (noise(dp) * 0.6 + noise(octave(dp, vec2(2.3, 6.1))) * 0.3);
  float trail = 0.0;
  float gx = dFdx(h) * uLines;
  float gy = dFdy(h) * uLines;
#endif

  float lc = h * uLines + 0.5;
  float density = max(sqrt(gx * gx + gy * gy), 1e-5);
  float dist = abs(fract(lc + 0.5) - 0.5) / density;
  float major = uMajor * (1.0 - step(0.5, mod(floor(lc + 0.5), 5.0)));

  vec2 hd = spot - uHeat.xy;
  // Use the same localized footprint for pointer heat and its separate point light.
  float hoverEnvelope = exp(-dot(hd, hd) / (uHeat.z * uHeat.z));
  float heat = hoverEnvelope * uHeat.w + trail * 0.6;
  float energy = heat + ring;

  float depth = max(vDepth, 0.01);
  float persp = clamp(sqrt(uRefDepth / depth), 0.6, 1.6);
  float width = uLineWidth * persp * (1.0 + 0.6 * major) * (1.0 + 0.45 * min(energy, 1.5));
  float soft = 1.0 + min(uFocus.y * abs(1.0 - uFocus.x / depth), uFocus.z);
  float crowd = smoothstep(0.3, 0.75, density * max(width, soft));
  float cover = stroke(dist, width, soft, density, crowd);
  vec3 cover3 = vec3(cover);
  if (split > 0.0) {
    float offset = split * density;
    cover3.r = stroke(abs(fract(lc + offset + 0.5) - 0.5) / density, width, soft, density, crowd);
    cover3.b = stroke(abs(fract(lc - offset + 0.5) - 0.5) / density, width, soft, density, crowd);
    vec2 block = floor(vec2(gl_FragCoord.x / (uPixel * 26.0), py / 5.0)) + uGlitchSeed * 71.0;
    float drop = fract(sin(dot(block, vec2(12.9898, 78.233))) * 43758.5453);
    cover3 *= drop > 0.82 ? 0.1 : 1.2;
  }

  vec3 normal = normalize(vNormal);
  float sun = clamp(dot(normal, uSun), 0.0, 1.0);
  vec3 toLamp = uLamp.xyz - vec3(vTerrain.x, vLift, vTerrain.y);
  float lampDistance = length(toLamp);
  float lamp = clamp(dot(normal, toLamp / max(lampDistance, 1e-3)), 0.0, 1.0) * uLamp.w * hoverEnvelope / (1.0 + lampDistance * lampDistance * 0.9);
  float level = mix(0.45, 1.05, smoothstep(0.0, 1.1, h)) * mix(0.35, 1.25, sun * sun) * (1.0 + 0.6 * major);
  level += heat * 1.4 + ring * 3.0 + lamp * 1.2;

  float fade = 1.0 - smoother((depth - uFade.x) / max(uFade.y - uFade.x, 1e-3));
  vec3 light = cover3 * level;

  if (uTrace.y > 0.0) {
    float traceWidth = uLineWidth * persp * 1.8;
    float trace = stroke(abs(h - uTrace.x) * uLines / density, traceWidth, soft, density, crowd);
    vec2 td = spot - uTrace.zw;
    light += trace * uTrace.y * mix(0.35, 1.0, exp(-dot(td, td) / 20.0)) * 2.6;
  }
  light *= fade * uBrightness * uReveal;

  if (uLightMode > 0.5) {
    float ink = (1.0 - exp(-max(max(light.r, light.g), light.b) * 1.8)) * 0.92 * uOpacity;
    outColor = vec4(uColor * ink, ink);
    return;
  }

  vec3 color = 1.0 - exp(-uColor * light * 1.8);
  float top = max(max(color.r, color.g), color.b);
  float dither = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  color = max(color + dither / 255.0 * step(0.002, top), 0.0);
  outColor = vec4(color, max(max(color.r, color.g), color.b)) * uOpacity;
}`,xo=`#version 300 es
${He}
uniform ivec2 uOrigin;
uniform ivec2 uCamCell;
uniform vec2 uCamFrac;
uniform float uSpacing;
uniform int uColumns;
uniform float uHeight;
uniform mat4 uViewProj;
uniform vec2 uView;
uniform float uSize;
uniform float uRefDepth;
uniform vec4 uHeat;
uniform float uTime;
uniform vec4 uGlitch[3];
uniform float uPixel;
out vec2 vCorner;
out float vSize;
out float vGlow;
out float vFrame;
out float vDepth;

void main() {
  ivec2 local = uOrigin + ivec2(gl_InstanceID % uColumns, gl_InstanceID / uColumns);
  ivec2 id = local + uCamCell;
  vec2 terrain = vec2(id) * uSpacing;
  vec2 world = vec2(local) * uSpacing - uCamFrac;
  float ring = swell(terrain);
  float h = (relief(terrain) + ring * 0.14) * settle(world) + sculpted(terrain).r;
  vec4 clip = uViewProj * vec4(world.x, h * uHeight + 0.05, world.y, 1.0);
  uint seed = lattice(id + ivec2(911, 377));
  float a = float(seed & 1023u) / 1023.0;
  float b = float((seed >> 10u) & 1023u) / 1023.0;
  vec2 hd = terrain - uHeat.xy;
  float heat = exp(-dot(hd, hd) / (uHeat.z * uHeat.z)) * uHeat.w;
  float blink = step(0.92, a) * (0.5 + 0.5 * sin(uTime * (1.4 + b * 2.2) + b * 40.0));
  float size = uSize * clamp(sqrt(uRefDepth / max(clip.w, 0.01)), 0.6, 1.3) * (1.0 + 0.4 * heat + 0.35 * blink);
  float frame = max(smoothstep(0.55, 0.95, blink), smoothstep(0.3, 0.8, heat));
  vec2 corner = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * 2.0 - 1.0;
  vec2 offset = corner * (size * (frame > 0.001 ? 2.6 : 1.0) + 1.5);
  float py = (clip.y / clip.w * 0.5 + 0.5) * uView.y / uPixel;
  float shift = 0.0;
  for (int i = 0; i < 3; i++) {
    if (py >= uGlitch[i].x && py < uGlitch[i].y) shift = uGlitch[i].z;
  }
  clip.xy += (offset + vec2(shift * uPixel, 0.0)) / uView * 2.0 * clip.w;
  gl_Position = clip;
  vCorner = offset;
  vSize = size;
  vFrame = frame;
  vGlow = 0.5 + 0.4 * b + blink * 0.9 + heat * 1.8 + ring * 3.0;
  vDepth = clip.w;
}`,go=`#version 300 es
precision highp float;
uniform vec3 uColor;
uniform vec2 uFade;
uniform float uReveal;
uniform float uBrightness;
uniform float uLightMode;
uniform float uOpacity;
uniform float uStyle;
uniform float uPixel;
in vec2 vCorner;
in float vSize;
in float vGlow;
in float vFrame;
in float vDepth;
out vec4 outColor;

float smoother(float x) {
  x = clamp(x, 0.0, 1.0);
  return x * x * x * (x * (x * 6.0 - 15.0) + 10.0);
}

void main() {
  vec2 a = abs(vCorner);
  float cover;
  if (uStyle < 0.5) {
    float thick = max(0.6 * uPixel, 0.5);
    float across = clamp(vSize - a.x + 0.5, 0.0, 1.0) * clamp(thick - a.y + 0.5, 0.0, 1.0);
    float down = clamp(vSize - a.y + 0.5, 0.0, 1.0) * clamp(thick - a.x + 0.5, 0.0, 1.0);
    cover = max(across, down);
  } else {
    cover = clamp(vSize * 0.42 - length(vCorner) + 0.5, 0.0, 1.0);
  }
  if (vFrame > 0.001) {
    float edge = vSize * 2.3;
    float reach = edge * 0.45;
    float line = max(0.5 * uPixel, 0.5);
    float sides = clamp(line - abs(a.x - edge) + 0.5, 0.0, 1.0) * clamp(a.y - edge + reach + 0.5, 0.0, 1.0) * clamp(edge + line - a.y + 0.5, 0.0, 1.0);
    float caps = clamp(line - abs(a.y - edge) + 0.5, 0.0, 1.0) * clamp(a.x - edge + reach + 0.5, 0.0, 1.0) * clamp(edge + line - a.x + 0.5, 0.0, 1.0);
    cover = max(cover, max(sides, caps) * vFrame * 0.8);
  }
  float fade = 1.0 - smoother((vDepth - uFade.x) / max(uFade.y - uFade.x, 1e-3));
  float light = cover * vGlow * fade * fade * uReveal * uBrightness;
  if (uLightMode > 0.5) {
    float ink = (1.0 - exp(-light * 1.8)) * 0.92 * uOpacity;
    outColor = vec4(uColor * ink, ink);
    return;
  }
  vec3 color = 1.0 - exp(-uColor * light * 1.8);
  outColor = vec4(color, max(max(color.r, color.g), color.b)) * uOpacity;
}`,Re=`#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,Eo=`#version 300 es
precision highp float;
uniform sampler2D uPrevious;
uniform vec4 uSegment;
uniform vec4 uBrush;
uniform vec4 uBurst;
uniform vec2 uDecay;
out vec4 outColor;

vec2 wrapped(vec2 d) {
  return d - ${ke}.0 * floor(d / ${ke}.0 + 0.5);
}

void main() {
  vec4 previous = texelFetch(uPrevious, ivec2(gl_FragCoord.xy), 0);
  vec2 t = gl_FragCoord.xy / ${be}.0 * ${ke}.0;
  vec2 a = wrapped(t - uSegment.xy);
  vec2 ab = uSegment.zw - uSegment.xy;
  float k = clamp(dot(a, ab) / max(dot(ab, ab), 1e-6), 0.0, 1.0);
  vec2 d = a - ab * k;
  float g = exp(-dot(d, d) / (uBrush.x * uBrush.x)) * uBrush.w;
  float height = previous.r * uDecay.x;
  height += (uBrush.y - height) * g * uBrush.z;
  float heat = previous.g * uDecay.y;
  heat += (1.0 - heat) * g * uBrush.z;
  vec2 b = wrapped(t - uBurst.xy);
  height += uBurst.w * exp(-dot(b, b) / (uBurst.z * uBurst.z));
  outColor = vec4(height, heat, 0.0, 1.0);
}`,yo=`#version 300 es
precision highp float;
uniform sampler2D uSource;
uniform vec2 uTarget;
uniform vec2 uTexel;
out vec4 outColor;

void main() {
  vec2 uv = gl_FragCoord.xy / uTarget;
  vec4 color = texture(uSource, uv - uTexel);
  color += texture(uSource, uv + uTexel);
  color += texture(uSource, uv + vec2(uTexel.x, -uTexel.y));
  color += texture(uSource, uv + vec2(-uTexel.x, uTexel.y));
  outColor = min(color * 0.25, vec4(1.0));
}`,wo=`#version 300 es
precision highp float;
uniform sampler2D uSource;
uniform vec2 uTarget;
uniform vec2 uStep;
out vec4 outColor;

void main() {
  vec2 uv = gl_FragCoord.xy / uTarget;
  vec4 color = texture(uSource, uv) * 0.181862;
  color += (texture(uSource, uv + uStep * 1.423135) + texture(uSource, uv - uStep * 1.423135)) * 0.284316;
  color += (texture(uSource, uv + uStep * 3.326702) + texture(uSource, uv - uStep * 3.326702)) * 0.106598;
  color += (texture(uSource, uv + uStep * 5.242989) + texture(uSource, uv - uStep * 5.242989)) * 0.018156;
  outColor = color;
}`,Fo=`#version 300 es
precision highp float;
uniform sampler2D uBloom0;
uniform sampler2D uBloom1;
uniform sampler2D uBloom2;
uniform sampler2D uBloom3;
uniform vec2 uView;
uniform float uGlow;
uniform float uLightMode;
out vec4 outColor;

void main() {
  vec2 uv = gl_FragCoord.xy / uView;
  vec4 halo = texture(uBloom0, uv) * 0.4;
  halo += texture(uBloom1, uv) * 0.3;
  halo += texture(uBloom2, uv) * 0.2;
  halo += texture(uBloom3, uv) * 0.1;
  if (uLightMode > 0.5) {
    outColor = halo * uGlow * 0.35;
    return;
  }
  vec3 color = halo.rgb * uGlow * 1.6;
  color = color / (1.0 + color);
  outColor = vec4(color, max(max(color.r, color.g), color.b));
}`,S=(n,c,u)=>Math.min(u,Math.max(c,n)),ie=n=>{const c=S(n,0,1);return c*c*c*(c*(c*6-15)+10)},To=(n,c)=>{let u=Math.imul(n+1073741824,2654435761)+Math.imul(c+1073741824,2246822519)>>>0;return u=Math.imul(u^u>>>15,739982445)>>>0,u=Math.imul(u^u>>>12,695872825)>>>0,(u^u>>>15)>>>0},Oe=(n,c,u,l)=>{const m=To(n,c);return((m&65535)/32767.5-1)*u+((m>>>16)/32767.5-1)*l},ae=(n,c)=>{const u=Math.floor(n),l=Math.floor(c),m=n-u,g=c-l,P=m*m*m*(m*(m*6-15)+10),j=g*g*g*(g*(g*6-15)+10),$=Oe(u,l,m,g),X=Oe(u+1,l,m-1,g),N=Oe(u,l+1,m,g-1),O=Oe(u+1,l+1,m-1,g-1),G=$+(X-$)*P;return G+(N+(O-N)*P-G)*j},_t=(n,c,u,l,m)=>{let g=n*u,P=c*u;const j=ae(g*.42+l,P*.42+m),$=ae(g*.42-m+5.2,P*.42-l+1.3);g+=j*.8,P+=$*.8;let X=ae(g,P)*.55;const N=1.6*g-1.2*P+7.1,O=1.2*g+1.6*P+3.7;X+=ae(N,O)*.15,X+=ae(1.6*N-1.2*O+1.9,1.2*N+1.6*O+8.3)*.04;const G=Math.log(1+Math.exp(7*(3*X+.05)))/7;return G*G*1.4+.1*X},Mo=(n,c,u)=>{const l=n*u*5+13.1,m=c*u*5+4.7;return ae(l,m)*.6+ae(1.6*l-1.2*m+2.3,1.2*l+1.6*m+6.1)*.3},Pt=(n,c,u)=>{const l=n.createShader(c);return l?(n.shaderSource(l,u),n.compileShader(l),l):null},ne=(n,c,u)=>{const l=Pt(n,n.VERTEX_SHADER,c),m=Pt(n,n.FRAGMENT_SHADER,u),g=n.createProgram();return!l||!m||!g?null:(n.attachShader(g,l),n.attachShader(g,m),n.linkProgram(g),n.deleteShader(l),n.deleteShader(m),{program:g,uniforms:{}})},Bt=(n,c)=>{if(!n.getProgramParameter(c.program,n.LINK_STATUS))return!1;const u=n.getProgramParameter(c.program,n.ACTIVE_UNIFORMS);for(let l=0;l<u;l++){const m=n.getActiveUniform(c.program,l);m&&(c.uniforms[m.name.replace(/\[0\]$/,"")]=n.getUniformLocation(c.program,m.name))}return!0},Ro=n=>{let c=String(n||"#ffffff").replace("#","").trim();(c.length===3||c.length===4)&&(c=c.slice(0,3).split("").map(l=>l+l).join(""));const u=parseInt(c.slice(0,6),16);return Number.isNaN(u)?[1,1,1]:[(u>>16&255)/255,(u>>8&255)/255,(u&255)/255]},bo=(n,c)=>{const u=Math.cos(c),l=[Math.sin(n)*u,-Math.sin(c),Math.cos(n)*u],m=[Math.cos(n),0,-Math.sin(n)],g=[l[1]*m[2]-l[2]*m[1],l[2]*m[0]-l[0]*m[2],l[0]*m[1]-l[1]*m[0]];return{f:l,r:m,u:g}},tt=n=>S(.4877/n,uo,.6),So=({eye:n,f:c,r:u,u:l},m,g)=>{const P=1/tt(m),j=1/(he-ze),$=[u[0],l[0],-c[0],0,u[1],l[1],-c[1],0,u[2],l[2],-c[2],0,-(u[0]*n[0]+u[1]*n[1]+u[2]*n[2]),-(l[0]*n[0]+l[1]*n[1]+l[2]*n[2]),c[0]*n[0]+c[1]*n[1]+c[2]*n[2],1],X=[P/m,0,0,0,0,P,0,0,0,0,(ze+he)*j,-1,0,0,2*ze*he*j,0];for(let N=0;N<4;N++)for(let O=0;O<4;O++){let G=0;for(let ue=0;ue<4;ue++)G+=X[ue*4+O]*$[N*4+ue];g[N*4+O]=G}return g},Lo=({color:n="#4f7cff",lineCount:c=22,lineWidth:u=1.2,majorLines:l=!0,elevation:m=1,foreground:g=.2,scale:P=1,detail:j=.35,tilt:$=32,speed:X=.25,direction:N="forward",morph:O=.2,glow:G=.6,depthOfField:ue=.4,fog:Nt=.35,brightness:It=1,opacity:Ot=1,mouseInteraction:zt=!0,hoverEffect:ot="lift",mouseRadius:kt=1,mouseStrength:Ut=.6,trail:Ht=.3,parallax:Xt=.5,clickEffect:Gt="pulse",markers:Vt="none",glitch:Zt=0,intro:qt=!0,lightMode:jt=!1,dpr:$t,frameInterval:Kt=0,onReadyChange:Wt,className:Yt="",style:Qt})=>{const rt=ee.useRef(null),it=ee.useRef(null),Xe=ee.useRef(null),Se=ee.useRef(0),[Jt,eo]=ee.useState(0),nt={color:n,lineCount:S(c,2,80),lineWidth:Math.max(.2,u),majorLines:l,elevation:S(m,0,3),foreground:S(g,0,1),scale:S(P,.2,5),detail:S(j,0,1),tilt:S($,12,90),speed:X,direction:Dt[N]??Dt.forward,morph:Math.max(0,O),glow:Math.max(0,G),depthOfField:S(ue,0,1),fog:S(Nt,0,1),brightness:Math.max(0,It),opacity:S(Ot,0,1),mouseInteraction:zt,hoverEffect:fo.includes(ot)?ot:"lift",mouseRadius:Math.max(.1,kt),mouseStrength:Math.max(0,Ut),trail:S(Ht,0,1),parallax:S(Xt,0,1),clickEffect:Gt,markers:so[Vt]??-1,glitch:S(Zt,0,1),intro:qt,lightMode:jt,dpr:$t,frameInterval:Kt,onReadyChange:Wt},L=ee.useRef(nt);return L.current=nt,ee.useEffect(()=>{const le=rt.current,A=it.current,to=Math.min(L.current.dpr||window.devicePixelRatio||1,2),e=A?.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:to<1.5,depth:!0,stencil:!1,powerPreference:L.current.mouseInteraction?"high-performance":"low-power"});if(!le||!A||!e)return;cancelAnimationFrame(Se.current),Se.current=0;const Ce=e.getExtension("KHR_parallel_shader_compile"),de=!!e.getExtension("EXT_color_buffer_float"),ve=ne(e,vo(de),po(de));let K=de?ne(e,Re,ho):null,W=de?ne(e,Re,Eo):null;const te=ne(e,Re,yo),Y=ne(e,Re,wo),pe=ne(e,Re,Fo),xe=ne(e,xo,go);if(!ve||!te||!Y||!pe||!xe)return;const Ge=()=>[ve,K,W,te,Y,pe,xe].filter(Boolean),at=()=>!Ce||Ge().every(t=>e.getProgramParameter(t.program,Ce.COMPLETION_STATUS_KHR)),ut=t=>!t||Bt(e,t)?t:(e.deleteProgram(t.program),null),lt=()=>(K=ut(K),W=ut(W),[ve,te,Y,pe,xe].every(t=>Bt(e,t)));if(!Ce&&!lt()){Ge().forEach(t=>e.deleteProgram(t.program));return}const ct=t=>{t.preventDefault(),L.current.onReadyChange?.(!1)},ft=()=>eo(t=>t+1);A.addEventListener("webglcontextlost",ct),A.addEventListener("webglcontextrestored",ft);const st=e.createVertexArray(),oo=de?e.RGBA16F:e.RGBA8,ge=(t,r,i,f)=>{const a=e.createTexture();return e.bindTexture(e.TEXTURE_2D,a),e.texStorage2D(e.TEXTURE_2D,1,i,t,r),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,f),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,f),a},Ve=()=>({texture:null,framebuffer:e.createFramebuffer(),depth:null,width:0,height:0}),Ze=(t,r,i,f)=>{t.texture&&t.width===r&&t.height===i||(t.texture&&e.deleteTexture(t.texture),t.texture=ge(r,i,oo,e.CLAMP_TO_EDGE),t.width=r,t.height=i,e.bindFramebuffer(e.FRAMEBUFFER,t.framebuffer),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t.texture,0),f&&(t.depth||(t.depth=e.createRenderbuffer()),e.bindRenderbuffer(e.RENDERBUFFER,t.depth),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_COMPONENT24,r,i),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,t.depth)))},Le=Ve(),Ae=Array.from({length:At},()=>[Ve(),Ve()]);let B=W?[0,1].map(()=>{const t=ge(be,be,e.RG16F,e.REPEAT),r=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,r),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),{texture:t,framebuffer:r}}):null;const Ee=ge(1,1,e.RGBA8,e.REPEAT),E={texture:null,heights:null,framebuffer:e.createFramebuffer(),width:0,height:0};let ce=0;const ro=(t,r)=>{E.texture&&t<=E.width&&r<=E.height||(E.texture&&e.deleteTexture(E.texture),E.heights&&e.deleteTexture(E.heights),E.width=Math.max(t,Math.ceil(E.width*1.25),64),E.height=Math.max(r,Math.ceil(E.height*1.25),64),E.texture=ge(E.width,E.height,e.RGBA16F,e.CLAMP_TO_EDGE),E.heights=ge(E.width,E.height,e.R32F,e.CLAMP_TO_EDGE),e.bindTexture(e.TEXTURE_2D,E.heights),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.bindFramebuffer(e.FRAMEBUFFER,E.framebuffer),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,E.texture,0),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT1,e.TEXTURE_2D,E.heights,0),e.drawBuffers([e.COLOR_ATTACHMENT0,e.COLOR_ATTACHMENT1]))},V=(t,r)=>{e.activeTexture(e.TEXTURE0+t),e.bindTexture(e.TEXTURE_2D,r)},Q=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,qe=new Float32Array(16),ye=new Float32Array(Ue*4),fe=new Float32Array(12),I={until:0,next:1.5,roll:0,seed:0};let je=7919;const Z=()=>(je=je*16807%2147483647,(je-1)/2147483646),q=[],z={x:0,y:0,inside:!1},h={width:1,height:1,ratio:1,cell:.05,cellKey:""},o={intro:L.current.intro&&!Q?0:1,rise:1,travelX:0,travelZ:0,morph:0,yaw:0,pitch:0,yawVelocity:0,pitchVelocity:0,presence:0,focus:Lt,hit:null,brushFrom:null,sculptLife:0,burst:null,level:0,trace:0,clock:0,tilt:L.current.tilt,elevation:L.current.elevation,scale:L.current.scale};o.rise=ie(o.intro);let oe=0,se=0,De=!0,_e=0,Pe=!Ce,mt=!0,ht=!1;const $e=()=>{const t=Math.min(o.tilt*Math.PI/180+o.pitch,Math.PI/2-1e-4),r=bo(o.yaw,t),i=o.elevation*Te*o.rise*.18,f=o.elevation*Te*o.rise*1.3+.9,a=Math.max(Lt,(f-i)/Math.sin(t));return{...r,distance:a,eye:[-r.f[0]*a,i-r.f[1]*a,-r.f[2]*a]}},Ke=(t,r,i)=>{const f=h.width/h.height,a=tt(f),v=[0,1,2].map(d=>t.f[d]+t.r[d]*r*a*f+t.u[d]*i*a),b=Math.hypot(v[0],v[1],v[2]);return v.map(d=>d/b)},We=(t,r)=>r[0]*t.f[0]+r[1]*t.f[1]+r[2]*t.f[2],Ye=(t,r)=>{const i=Ke(t,0,r);return i[1]>-.001?1/0:t.eye[1]/-i[1]*We(t,i)},dt=(t,r)=>[Ye(t,-1)*.9,t.distance,r.foreground],io=(t,r,i,f)=>{const a=(i-t.eye[0])*t.f[0]-t.eye[1]*t.f[1]+(f-t.eye[2])*t.f[2];return r[2]+(1-r[2])*ie((a-r[0])/Math.max(r[1]-r[0],.001))},vt=(t,r,i,f)=>{const a=Ke(t,i,f),v=o.elevation*Te*o.rise,b=Me/o.scale,d=dt(t,r),w=x=>{const k=t.eye[0]+a[0]*x,R=t.eye[2]+a[2]*x,re=_t(o.travelX+k,o.travelZ+R,b,o.morph*.37,o.morph*.23);return t.eye[1]+a[1]*x-re*v*io(t,d,k,R)};let M=he,D=w(M);for(let x=0;x<200&&M<ze*.5;x++){const k=M+Math.max(.02,D*.4),R=w(k);if(R<0){let re=M,U=k;for(let we=0;we<10;we++){const T=(re+U)*.5;w(T)<0?U=T:re=T}return{x:o.travelX+t.eye[0]+a[0]*U,y:t.eye[1]+a[1]*U,z:o.travelZ+t.eye[2]+a[2]*U,depth:U*We(t,a)}}M=k,D=R}return null},no=(t,r,i)=>{const f=o.elevation*Te*o.rise*1.7+.2+r.mouseStrength,a={minX:1/0,maxX:-1/0,minZ:1/0,maxZ:-1/0,near:1/0},v=(b,d)=>{const w=t.eye[0]+b[0]*d,M=t.eye[2]+b[2]*d;a.minX=Math.min(a.minX,w),a.maxX=Math.max(a.maxX,w),a.minZ=Math.min(a.minZ,M),a.maxZ=Math.max(a.maxZ,M)};for(const b of[-1.08,0,1.08])for(const d of[-1.08,1.08]){const w=Ke(t,b,d),M=Math.max(We(t,w),.001);let D=he,x=i*1.05/M;w[1]<-1e-4&&(D=Math.max(he,(t.eye[1]-f)/-w[1]),x=Math.min(x,t.eye[1]/-w[1])),D=Math.min(D,x),v(w,D),v(w,x),a.near=Math.min(a.near,D*M)}return a},pt=(t,r)=>{const i=Math.floor(o.travelX/r),f=Math.floor(o.travelZ/r),a=o.travelX-i*r,v=o.travelZ-f*r,b=Math.floor((t.minX+a)/r)-2,d=Math.floor((t.minZ+v)/r)-2,w=S(Math.ceil((t.maxX+a)/r)+2-b,1,4e3),M=S(Math.ceil((t.maxZ+v)/r)+2-d,1,Math.floor(et*1.5/w));return{cell:r,camX:i,camZ:f,fracX:a,fracZ:v,k0:b,m0:d,columns:w,rows:M}},Qe=()=>{if(!Pe||e.isContextLost())return;const t=L.current,r=$e();So(r,h.width/h.height,qe);const i=Ye(r,-1),f=Math.min(Ye(r,1),r.distance*3.2),a=Math.max(f,i*1.6,r.distance*1.4),v=a+(i*1.8-a)*t.fog,b=v*.7+(i*.7-v*.7)*t.fog,d=no(r,t,v),w=`${h.width}x${h.height}@${h.ratio}|${Math.round(o.tilt/4)}|${Math.round(o.elevation*5)}|${t.fog}`;if(w!==h.cellKey){h.cellKey=w;const y=h.height*h.ratio*.5/tt(h.width/h.height);let C=S(14*Math.max(d.near,.5)/y,.02,.4);const F=(d.maxX-d.minX)*(d.maxZ-d.minZ)/(C*C);F>et&&(C*=Math.sqrt(F/et)),h.cell=C}const M=Ro(t.color),D=o.elevation*Te*o.rise,x=pt(d,h.cell),k=dt(r,t),R=t.markers>=0?pt(d,mo):null,U=(o.hit&&t.mouseInteraction?o.presence:0)*(.35+.5*t.mouseStrength),we=t.depthOfField*h.height*.016,T=ie(o.intro/.35),H=o.hit?o.hit.x:0,me=o.hit?o.hit.z:0;if(ye.fill(0),q.forEach((y,C)=>{ye.set([y.x,y.z,y.age*4.2,Math.exp(-y.age*1.1)*ie(y.age/.08)],C*4)}),e.bindVertexArray(st),K){const y=x.columns+7,C=x.rows+7;ro(y,C),e.bindFramebuffer(e.FRAMEBUFFER,E.framebuffer),e.viewport(0,0,y,C),e.useProgram(K.program);const F=K.uniforms;V(0,B?B[ce].texture:Ee),e.uniform1i(F.uSculpt,0),e.uniform1f(F.uSculptOn,B?1:0),e.uniform1f(F.uFrequency,Me/o.scale),e.uniform2f(F.uMorph,o.morph*.37,o.morph*.23),e.uniform4fv(F.uPulses,ye),e.uniform2i(F.uBase,x.k0-2+x.camX,x.m0-2+x.camZ),e.uniform1f(F.uCell,x.cell),e.uniform1f(F.uDetail,t.detail),e.disable(e.DEPTH_TEST),e.disable(e.BLEND),e.drawArrays(e.TRIANGLES,0,3)}const Fe=(y,C,F,_)=>{e.viewport(0,0,C,F),e.useProgram(ve.program);const s=ve.uniforms;if(V(0,K?E.texture:Ee),e.uniform1i(s.uField,0),V(1,K?E.heights:Ee),e.uniform1i(s.uHeightField,1),e.uniform1f(s.uFrequency,Me/o.scale),e.uniform2f(s.uMorph,o.morph*.37,o.morph*.23),e.uniform4fv(s.uPulses,ye),e.uniform2i(s.uOrigin,x.k0,x.m0),e.uniform2i(s.uCamCell,x.camX,x.camZ),e.uniform2f(s.uCamFrac,x.fracX,x.fracZ),e.uniform1f(s.uCell,x.cell),e.uniform1i(s.uStride,_),e.uniform1f(s.uHeight,D),e.uniform3fv(s.uEye,r.eye),e.uniform3fv(s.uForward,r.f),e.uniform3fv(s.uNear,k),e.uniform1f(s.uRefDepth,r.distance),e.uniformMatrix4fv(s.uViewProj,!1,qe),e.uniform1f(s.uDetail,t.detail),e.uniform1f(s.uLines,t.lineCount),e.uniform1f(s.uLineWidth,t.lineWidth*y),e.uniform1f(s.uMajor,t.majorLines?1:0),e.uniform3fv(s.uColor,M),e.uniform1f(s.uBrightness,t.brightness),e.uniform2f(s.uFade,b,v),e.uniform3f(s.uFocus,o.focus,we*y,h.height*.03*y),e.uniform4f(s.uHeat,H,me,.9*t.mouseRadius,U),e.uniform4f(s.uLamp,H,o.hit?o.hit.y+1.4:0,me,U),e.uniform4f(s.uTrace,o.level,o.trace,H,me),e.uniform3fv(s.uSun,co),e.uniform1f(s.uReveal,T),e.uniform1f(s.uLightMode,t.lightMode?1:0),e.uniform1f(s.uOpacity,t.opacity),e.uniform4fv(s.uGlitch,fe),e.uniform1f(s.uGlitchSeed,I.seed),e.uniform1f(s.uPixel,y),e.enable(e.DEPTH_TEST),e.depthFunc(e.LESS),e.disable(e.BLEND),e.clearColor(0,0,0,0),e.clearDepth(1),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,2*(Math.ceil(x.columns/_)+1),Math.ceil(x.rows/_)),R){e.useProgram(xe.program);const p=xe.uniforms;V(2,B?B[ce].texture:Ee),e.uniform1i(p.uSculpt,2),e.uniform1f(p.uSculptOn,B?1:0),e.uniform1f(p.uFrequency,Me/o.scale),e.uniform2f(p.uMorph,o.morph*.37,o.morph*.23),e.uniform4fv(p.uPulses,ye),e.uniform3fv(p.uEye,r.eye),e.uniform3fv(p.uForward,r.f),e.uniform3fv(p.uNear,k),e.uniform2i(p.uOrigin,R.k0,R.m0),e.uniform2i(p.uCamCell,R.camX,R.camZ),e.uniform2f(p.uCamFrac,R.fracX,R.fracZ),e.uniform1f(p.uSpacing,R.cell),e.uniform1i(p.uColumns,R.columns+1),e.uniform1f(p.uHeight,D),e.uniformMatrix4fv(p.uViewProj,!1,qe),e.uniform2f(p.uView,C,F),e.uniform1f(p.uSize,4*y),e.uniform1f(p.uRefDepth,r.distance),e.uniform4f(p.uHeat,H,me,1.2*t.mouseRadius,U),e.uniform1f(p.uTime,o.clock),e.uniform4fv(p.uGlitch,fe),e.uniform1f(p.uPixel,y),e.uniform3fv(p.uColor,M),e.uniform2f(p.uFade,b,v),e.uniform1f(p.uReveal,T),e.uniform1f(p.uBrightness,t.brightness),e.uniform1f(p.uLightMode,t.lightMode?1:0),e.uniform1f(p.uOpacity,t.opacity),e.uniform1f(p.uStyle,t.markers),e.depthFunc(e.LEQUAL),e.depthMask(!1),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,4,(R.columns+1)*(R.rows+1)),e.disable(e.BLEND),e.depthMask(!0)}e.disable(e.DEPTH_TEST)},Ie=t.glow>.001;if(Ie){const y=Math.max(1,Math.round(h.width/2)),C=Math.max(1,Math.round(h.height/2));Ze(Le,y,C,!0),Ae.forEach((_,s)=>{const p=Math.max(1,Math.round(h.width/2**(s+2))),St=Math.max(1,Math.round(h.height/2**(s+2)));Ze(_[0],p,St,!1),Ze(_[1],p,St,!1)}),e.bindFramebuffer(e.FRAMEBUFFER,Le.framebuffer),Fe(.5,y,C,2);let F=Le;Ae.forEach(([_,s])=>{e.bindFramebuffer(e.FRAMEBUFFER,_.framebuffer),e.viewport(0,0,_.width,_.height),e.useProgram(te.program),V(0,F.texture),e.uniform1i(te.uniforms.uSource,0),e.uniform2f(te.uniforms.uTarget,_.width,_.height),e.uniform2f(te.uniforms.uTexel,1/F.width,1/F.height),e.drawArrays(e.TRIANGLES,0,3),e.useProgram(Y.program),e.uniform1i(Y.uniforms.uSource,0),e.uniform2f(Y.uniforms.uTarget,s.width,s.height),e.bindFramebuffer(e.FRAMEBUFFER,s.framebuffer),V(0,_.texture),e.uniform2f(Y.uniforms.uStep,1/_.width,0),e.drawArrays(e.TRIANGLES,0,3),e.bindFramebuffer(e.FRAMEBUFFER,_.framebuffer),V(0,s.texture),e.uniform2f(Y.uniforms.uStep,0,1/s.height),e.drawArrays(e.TRIANGLES,0,3),F=_})}if(e.bindFramebuffer(e.FRAMEBUFFER,null),Fe(h.ratio,A.width,A.height,1),Ie){e.viewport(0,0,A.width,A.height),e.useProgram(pe.program);const y=pe.uniforms;Ae.forEach(([C],F)=>{V(F,C.texture),e.uniform1i(y[`uBloom${F}`],F)}),e.uniform2f(y.uView,A.width,A.height),e.uniform1f(y.uGlow,t.glow*T),e.uniform1f(y.uLightMode,t.lightMode?1:0),e.enable(e.BLEND),t.lightMode?e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA):e.blendFunc(e.ONE,e.ONE),e.drawArrays(e.TRIANGLES,0,3),e.disable(e.BLEND)}for(let y=At;y>=0;y--)V(y,null);mt&&(mt=!1,L.current.onReadyChange?.(!0))},ao=(t,r)=>{if(!B||!W)return!1;const i=t.mouseInteraction&&t.hoverEffect==="lift"&&o.presence>.001?o.hit:null,f=o.burst;if(!i&&!f&&o.sculptLife<=0)return!1;const a=o.brushFrom||i,v=B[ce],b=B[1-ce];e.bindFramebuffer(e.FRAMEBUFFER,b.framebuffer),e.viewport(0,0,be,be),e.useProgram(W.program);const d=W.uniforms;if(V(0,v.texture),e.uniform1i(d.uPrevious,0),i&&a?e.uniform4f(d.uSegment,a.x,a.z,i.x,i.z):e.uniform4f(d.uSegment,0,0,0,0),e.uniform4f(d.uBrush,1.1*t.mouseRadius,.9*t.mouseStrength,1-Math.exp(-r*7),i?o.presence:0),f){const M=ie(f.age/.7);f.age+=r;const D=(ie(f.age/.7)-M)*.9*Math.max(t.mouseStrength,.3);e.uniform4f(d.uBurst,f.x,f.z,1.6*t.mouseRadius,D),f.age>=.7&&(o.burst=null)}else e.uniform4f(d.uBurst,0,0,1,0);const w=.25+3*t.trail*t.trail;return e.uniform2f(d.uDecay,Math.exp(-r/w),Math.exp(-r/.7)),e.disable(e.BLEND),e.drawArrays(e.TRIANGLES,0,3),ce=1-ce,o.brushFrom=i?{x:i.x,z:i.z}:null,i||f?o.sculptLife=w*6:o.sculptLife-=r,!0};let xt=L.current.dpr;const Je=()=>{const t=L.current;xt=t.dpr,h.width=Math.max(1,le.clientWidth),h.height=Math.max(1,le.clientHeight),h.ratio=Math.min(t.dpr||window.devicePixelRatio||1,2),A.width=Math.max(1,Math.round(h.width*h.ratio)),A.height=Math.max(1,Math.round(h.height*h.ratio)),Qe(),J()},Be=t=>{if(oe=0,!De||document.hidden)return;if(!Pe){if(e.isContextLost())return;if(!at()){oe=requestAnimationFrame(Be);return}if(!lt()){bt();return}!W&&B&&(B.forEach(T=>{e.deleteTexture(T.texture),e.deleteFramebuffer(T.framebuffer)}),B=null),Pe=!0,Qe()}const r=L.current;if(se&&t-se<r.frameInterval){oe=requestAnimationFrame(Be);return}r.dpr!==xt&&Je();const i=se?S((t-se)/1e3,0,1/20):1/60;se=t,!r.intro||Q?o.intro=1:o.intro<1&&(o.intro=Math.min(1,o.intro+i/lo)),o.rise=ie(o.intro);const f=Q?1:1-Math.exp(-i/.4);o.tilt+=(r.tilt-o.tilt)*f,o.elevation+=(r.elevation-o.elevation)*f,o.scale=r.scale,o.clock+=i;const a=Q?0:r.glitch;if(a>0)if(o.clock>=I.next&&o.clock>=I.until&&(I.until=o.clock+.1+Z()*.22*(.5+a),I.next=I.until+(9-7.4*a)*(.45+Z()*1.1),I.roll=0),o.clock<I.until){if(o.clock>=I.roll){fe.fill(0);const T=1+Math.floor(Z()*3);for(let H=0;H<T;H++){const me=3+Z()*Z()*h.height*.14,Fe=Z()*h.height,Ie=(Z()-.5)*2*(10+46*a);fe.set([Fe,Fe+me,Ie,1+Z()*3*a],H*4)}I.seed=Z(),I.roll=o.clock+.04+Z()*.05}}else fe.fill(0);else fe.fill(0);Q||(o.travelX+=r.direction[0]*r.speed*.8*i,o.travelZ+=r.direction[1]*r.speed*.8*i,o.morph+=r.morph*.12*i);const v=z.inside&&r.mouseInteraction;o.presence+=((v?1:0)-o.presence)*(1-Math.exp(-i/(v?.18:.45)));const b=z.x/h.width*2-1,d=1-z.y/h.height*2,w=Q||!v?0:r.parallax,M=b*w*.09,D=-d*w*.045;o.yawVelocity+=(38*(M-o.yaw)-11*o.yawVelocity)*i,o.pitchVelocity+=(38*(D-o.pitch)-11*o.pitchVelocity)*i,o.yaw+=o.yawVelocity*i,o.pitch+=o.pitchVelocity*i;const x=$e();v?(o.hit=vt(x,r,b,d),o.hit&&o.brushFrom&&Math.hypot(o.hit.x-o.brushFrom.x,o.hit.z-o.brushFrom.z)>3*r.mouseRadius&&(o.brushFrom=null)):o.presence<.002&&(o.hit=null,o.brushFrom=null);const k=o.hit&&r.mouseInteraction&&r.hoverEffect==="trace"?o.presence:0;if(o.hit){const T=Me/o.scale,H=_t(o.hit.x,o.hit.z,T,o.morph*.37,o.morph*.23)+r.detail*.1*Mo(o.hit.x,o.hit.z,T);o.level=o.trace<.01?H:o.level+(H-o.level)*(1-Math.exp(-i/.09))}o.trace+=(k-o.trace)*(1-Math.exp(-i/.2));const R=o.hit&&r.depthOfField>0?o.hit.depth:x.distance;o.focus+=(R-o.focus)*(1-Math.exp(-i/.35));for(let T=q.length-1;T>=0;T--)q[T].age+=i,q[T].age>4&&q.splice(T,1);const re=ao(r,i);Qe();const U=Math.abs(r.tilt-o.tilt)>.01||Math.abs(r.elevation-o.elevation)>1e-4||Math.abs(o.yaw-M)>1e-4||Math.abs(o.pitch-D)>1e-4||Math.abs(o.yawVelocity)>1e-4||Math.abs(o.pitchVelocity)>1e-4||Math.abs(R-o.focus)>.001||Math.abs(k-o.trace)>.001;_e=!Q&&(r.speed!==0||r.morph!==0||r.glitch>0||r.markers>=0)||o.intro<1||q.length>0||re||U||o.presence>.001&&o.presence<.999?0:_e+i,_e<.5&&(oe=requestAnimationFrame(Be))};function J(){_e=0,!oe&&De&&!document.hidden&&(se=0,oe=requestAnimationFrame(Be))}const gt=t=>{const r=le.getBoundingClientRect(),i=t.clientX-r.left,f=t.clientY-r.top;return{x:i,y:f,inside:i>=0&&f>=0&&i<=r.width&&f<=r.height}},Et=t=>{if(!L.current.mouseInteraction)return;const{x:r,y:i,inside:f}=gt(t),a=z.inside;z.inside=f,f&&(z.x=r,z.y=i),(f||a)&&J()},yt=t=>{const r=L.current;if(!r.mouseInteraction)return;const{x:i,y:f,inside:a}=gt(t);if(!a||(z.x=i,z.y=f,z.inside=!0,J(),r.glitch>0&&!Q&&(I.until=o.clock+.16,I.roll=0),!r.mouseInteraction||r.clickEffect!=="pulse"&&r.clickEffect!=="peak"))return;const v=vt($e(),r,i/h.width*2-1,1-f/h.height*2);v&&(r.clickEffect==="peak"&&B?o.burst={x:v.x,z:v.z,age:0}:r.clickEffect==="pulse"&&(q.length>=Ue&&q.shift(),q.push({x:v.x,z:v.z,age:0})))},Ne=t=>{t.pointerType==="touch"&&(z.inside=!1,J())},wt=()=>{z.inside=!1,J()},Ft=()=>J(),Tt=new ResizeObserver(Je);Tt.observe(le);const Mt=new IntersectionObserver(t=>{De=t.some(r=>r.isIntersecting),De&&J()});Mt.observe(le),window.addEventListener("pointermove",Et,{passive:!0}),window.addEventListener("pointerdown",yt,{passive:!0}),window.addEventListener("pointerup",Ne,{passive:!0}),window.addEventListener("pointercancel",Ne,{passive:!0}),document.documentElement.addEventListener("pointerleave",wt),document.addEventListener("visibilitychange",Ft);const Rt=()=>{if(!e.isContextLost()){if(!Pe&&!at()){requestAnimationFrame(Rt);return}Ge().forEach(t=>e.deleteProgram(t.program))}},bt=()=>{ht||(ht=!0,cancelAnimationFrame(oe),Xe.current=null,Tt.disconnect(),Mt.disconnect(),window.removeEventListener("pointermove",Et),window.removeEventListener("pointerdown",yt),window.removeEventListener("pointerup",Ne),window.removeEventListener("pointercancel",Ne),document.documentElement.removeEventListener("pointerleave",wt),document.removeEventListener("visibilitychange",Ft),A.removeEventListener("webglcontextlost",ct),A.removeEventListener("webglcontextrestored",ft),[Le,...Ae.flat()].forEach(t=>{t.texture&&e.deleteTexture(t.texture),t.depth&&e.deleteRenderbuffer(t.depth),e.deleteFramebuffer(t.framebuffer)}),B?.forEach(t=>{e.deleteTexture(t.texture),e.deleteFramebuffer(t.framebuffer)}),e.deleteTexture(Ee),e.deleteVertexArray(st),E.texture&&e.deleteTexture(E.texture),E.heights&&e.deleteTexture(E.heights),e.deleteFramebuffer(E.framebuffer),Rt())};return Je(),Xe.current=J,()=>{L.current.onReadyChange?.(!1),bt();const t=()=>{Se.current=0,!A.isConnected&&!e.isContextLost()&&e.getExtension("WEBGL_lose_context")?.loseContext()};A.isConnected?Se.current=requestAnimationFrame(t):t()}},[Jt]),ee.useEffect(()=>{Xe.current?.()}),Ct.jsx("div",{ref:rt,className:`topography-container ${Yt}`.trim(),style:Qt,children:Ct.jsx("canvas",{ref:it,className:"topography-canvas","aria-hidden":"true"})})};export{Lo as default};
