/**
 * Full-frame fragment shaders for the showreel (hero light, edge glow). Raw WebGL, one triangle,
 * capped frame rate and pixel ratio. Created only by ShowreelDriver when motion is allowed; the
 * loop runs only between start() and stop(); dispose() releases the context.
 *
 * The drawing buffer follows the canvas box, which never changes size while scrolling (the hero card
 * shrinks by clip, not by size), so there is no reallocation during the showreel.
 */
import { SHADER_COLORS, tokenRgb } from './tokens'


const SIMPLEX = /* glsl */ `
vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
// 2D simplex noise, Ashima Arts / Stefan Gustavson (MIT).
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m; m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 a0 = x - floor(x + 0.5);
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}`

/** Navy light field: deep navy at the top, raised navy currents, a harbour-cyan horizon, pointer lift. */
export const HERO_LIGHT = /* glsl */ `
precision mediump float;
uniform vec2 u_res; uniform float u_time; uniform vec2 u_mouse;
uniform vec3 u_deep; uniform vec3 u_navy; uniform vec3 u_raised; uniform vec3 u_cyan;
${SIMPLEX}
void main() {
  vec2 st = gl_FragCoord.xy / u_res;
  vec2 p = vec2(st.x * u_res.x / u_res.y, st.y);
  float t = u_time * 0.06;
  float n1 = snoise(p * 0.9 + vec2(t, -t * 0.7));
  float n2 = snoise(p * 1.8 + vec2(-t * 1.3, t) + n1 * 0.6);
  vec3 deep = u_deep, navy = u_navy, raised = u_raised, cyan = u_cyan;
  vec3 col = mix(navy, deep, smoothstep(0.1, 1.0, st.y + n1 * 0.12));
  float current = smoothstep(0.05, 0.9, n1 * 0.55 + n2 * 0.45 + (1.0 - st.y) * 0.7 - 0.3);
  col = mix(col, raised, current * 0.55);
  float horizon = exp(-pow((st.y - 0.1 - n2 * 0.05) * 4.5, 2.0));
  col += cyan * horizon * (0.16 + 0.1 * n1);
  col += cyan * exp(-3.0 * distance(st, u_mouse)) * 0.09;
  col *= 0.72 + 0.28 * smoothstep(1.3, 0.3, distance(st, vec2(0.5, 0.35)));
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  col += (grain - 0.5) * 0.025;
  gl_FragColor = vec4(col, 1.0);
}`

/** Quiet harbour-cyan glow in two corners, transparent elsewhere (premultiplied). */
export const EDGE_GLOW = /* glsl */ `
precision mediump float;
uniform vec2 u_res; uniform float u_time; uniform vec2 u_mouse;
uniform vec3 u_teal; uniform vec3 u_cyan;
${SIMPLEX}
void main() {
  vec2 st = gl_FragCoord.xy / u_res;
  float t = u_time * 0.08;
  float corners = exp(-3.0 * distance(st, vec2(0.0, 1.0))) + exp(-3.0 * distance(st, vec2(1.0, 0.0)));
  float n = 0.5 + 0.5 * snoise(st * 2.2 + vec2(t, -t));
  float a = clamp(corners * (0.5 + 0.5 * n) * 0.6, 0.0, 0.6);
  vec3 col = mix(u_teal, u_cyan, n);
  gl_FragColor = vec4(col * a, a);
}`

export type ShaderCanvas = { start(): void; stop(): void; setPointer(x: number, y: number): void; resize(): void; dispose(): void }

export function createShaderCanvas(canvas: HTMLCanvasElement, fragment: string, { fps = 36, pixelRatio = 1 } = {}): ShaderCanvas | null {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, depth: false, stencil: false, powerPreference: 'low-power' })
  if (!gl) return null
  const shader = (type: number, src: string) => {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader')
    return s
  }
  const vs = shader(gl.VERTEX_SHADER, 'attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }')
  const fs = shader(gl.FRAGMENT_SHADER, fragment)
  const program = gl.createProgram()!
  gl.attachShader(program, vs)
  gl.attachShader(program, fs)
  gl.linkProgram(program)
  gl.useProgram(program)
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(program, 'a')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  const uRes = gl.getUniformLocation(program, 'u_res')
  const uTime = gl.getUniformLocation(program, 'u_time')
  const uMouse = gl.getUniformLocation(program, 'u_mouse')
  // Portlink's colours from the tokens, once (C6); a shader that does not declare one gets a null location.
  for (const [uniform, [token, fallback]] of Object.entries(SHADER_COLORS)) {
    const at = gl.getUniformLocation(program, uniform)
    if (at) gl.uniform3f(at, ...tokenRgb(canvas, token, fallback))
  }

  const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 }
  let raf = 0
  let running = false
  let last = 0
  const born = performance.now()
  const interval = 1000 / fps

  function resize() {
    const w = Math.max(1, Math.round(canvas.clientWidth * pixelRatio))
    const h = Math.max(1, Math.round(canvas.clientHeight * pixelRatio))
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
    gl!.viewport(0, 0, w, h)
  }
  function frame(now: number) {
    if (!running) return
    raf = requestAnimationFrame(frame)
    if (now - last < interval) return
    last = now
    mouse.x += (mouse.tx - mouse.x) * 0.12
    mouse.y += (mouse.ty - mouse.y) * 0.12
    gl!.uniform2f(uRes, canvas.width, canvas.height)
    gl!.uniform1f(uTime, (now - born) / 1000)
    gl!.uniform2f(uMouse, mouse.x, mouse.y)
    gl!.drawArrays(gl!.TRIANGLES, 0, 3)
  }
  resize()
  return {
    start() { if (running) return; running = true; raf = requestAnimationFrame(frame) },
    stop() { running = false; cancelAnimationFrame(raf) },
    setPointer(x, y) { mouse.tx = x; mouse.ty = y },
    resize,
    dispose() {
      running = false
      cancelAnimationFrame(raf)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
