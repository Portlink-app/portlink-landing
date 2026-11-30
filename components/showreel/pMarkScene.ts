/**
 * Procedural Portlink P sculpture for the showreel finale (DIRECTION.md, ruling 27.11.2026: today's
 * P is the parent mark until David picks a brand family). Imported lazily by the showreel driver only when
 * motion is allowed and the finale is near; nothing here runs on the server. No model file: the
 * outline is the clean traced P from lib/brand/portlink-mark.ts (vendored from portlink-platform
 * brand-marks.json), read by SVGLoader, so the counter of the bowl stays a true hole, and extruded.
 * Brushed metal, neutral light, navy ground supplied by the stage.
 *
 * Assembly runs once on its own ('time') or follows the scroll ('manual'): the P rises and turns
 * to face the viewer while it gains its depth. The render loop runs only between start() and
 * stop(); dispose() frees every GPU resource.
 */
import {
  ACESFilmicToneMapping, Box3, CanvasTexture, Color, DirectionalLight, ExtrudeGeometry, Group, Mesh,
  MeshPhysicalMaterial, PerspectiveCamera, PMREMGenerator, RepeatWrapping, Scene, SRGBColorSpace,
  Vector3, WebGLRenderer, type Shape, type Texture,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import { portlinkMark, markBoxTransform, MARK_BOX } from '@/lib/brand/portlink-mark'
import { tokenHex } from './tokens'

/** The P in its 64-unit box (y down), as SVGLoader shapes. */
function markShapes(): Shape[] {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MARK_BOX} ${MARK_BOX}"><g transform="${markBoxTransform}"><g transform="${portlinkMark.transform}"><path d="${portlinkMark.path}"/></g></g></svg>`
  const { paths } = new SVGLoader().parse(svg)
  return paths.flatMap(path => SVGLoader.createShapes(path))
}

function brushedTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')!
  g.fillStyle = '#8a8a8a'
  g.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 1400; i++) {
    const v = 90 + Math.random() * 110
    g.fillStyle = `rgba(${v},${v},${v},${0.08 + Math.random() * 0.18})`
    g.fillRect(Math.random() * 256, Math.random() * 256, 20 + Math.random() * 140, 1)
  }
  const t = new CanvasTexture(c)
  t.wrapS = t.wrapT = RepeatWrapping
  t.repeat.set(0.06, 0.02)
  return t
}

const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3)

export type PMarkScene = {
  start(): void
  stop(): void
  setPointer(x: number, y: number): void
  setScroll(progress: number): void
  /** Only with assembly 'manual': 0 flat and turned away, 1 at full depth facing the viewer. */
  setAssemble(progress: number): void
  resize(width: number, height: number): void
  dispose(): void
}

const DEPTH = 6
const BEVEL = 0.7

/** The next idle moment (or a short timeout), so each build stage gets a task of its own. */
function later(fn: () => void): () => void {
  const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback
  if (ric) { const id = ric(fn, { timeout: 600 }); return () => window.cancelIdleCallback?.(id) }
  const id = window.setTimeout(fn, 16); return () => window.clearTimeout(id)
}

/**
 * Builds in stages, one idle slot each, and draws nothing until the last one has finished (ASSESSMENT
 * C1: built in one task with the three.js chunk it cost 285 to 655 ms at 4x CPU): renderer and camera
 * now; then the extruded P; then the room environment; then the material, compiled with compileAsync
 * so the first frame never waits on the driver. `onFirstFrame` runs after the first drawn frame.
 */
export function createPMarkScene(canvas: HTMLCanvasElement, { pixelRatio, onFirstFrame, assembly = 'time' }: { pixelRatio: number; onFirstFrame: () => void; assembly?: 'time' | 'manual' }): PMarkScene {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(pixelRatio)
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.82

  const scene = new Scene()
  const camera = new PerspectiveCamera(30, 1, 1, 400)
  camera.position.set(0, 0, 150)
  const root = new Group()
  root.scale.setScalar(0.8)
  scene.add(root)
  const key = new DirectionalLight('#ffffff', 1.15)
  key.position.set(50, 70, 90)
  const rim = new DirectionalLight(tokenHex(canvas, '--pl-metal-rim', '#c9d6e6'), 0.9)
  rim.position.set(-70, -30, 40)
  scene.add(key, rim)

  let geometry: ExtrudeGeometry | null = null
  let pmrem: PMREMGenerator | null = null
  let room: RoomEnvironment | null = null
  let env: Texture | null = null
  let brushed: CanvasTexture | null = null
  let metal: MeshPhysicalMaterial | null = null
  let mark: Mesh | null = null
  let ready = false
  let disposed = false
  let cancel = () => {}

  const stages: (() => Promise<unknown> | void)[] = [
    // SVG space is y down. Turning the solid half a turn about x puts it y up without mirroring the
    // outline, so face winding (and the hole in the bowl) is kept; then centre it on its own box.
    () => {
      const g = new ExtrudeGeometry(markShapes(), { depth: DEPTH - BEVEL * 2, bevelEnabled: true, bevelThickness: BEVEL, bevelSize: BEVEL * 0.6, bevelSegments: 3, curveSegments: 6 })
      g.rotateX(Math.PI)
      g.computeBoundingBox()
      const centre = (g.boundingBox ?? new Box3()).getCenter(new Vector3())
      g.translate(-centre.x, -centre.y, -centre.z)
      geometry = g
    },
    () => {
      pmrem = new PMREMGenerator(renderer)
      room = new RoomEnvironment()
      env = pmrem.fromScene(room, 0.04).texture
      scene.environment = env
      scene.environmentIntensity = 0.55
    },
    () => {
      brushed = brushedTexture()
      metal = new MeshPhysicalMaterial({ color: new Color(tokenHex(canvas, '--pl-metal', '#a7b3c1')), metalness: 1, roughness: 0.34, roughnessMap: brushed, bumpMap: brushed, bumpScale: 0.25, anisotropy: 0.8, envMapIntensity: 0.8, clearcoat: 0.25, clearcoatRoughness: 0.3 })
      mark = new Mesh(geometry!, metal)
      root.add(mark)
      return renderer.compileAsync(scene, camera)
    },
  ]
  const step = (i: number) => {
    cancel = later(() => {
      if (disposed) return
      if (i === stages.length) { ready = true; if (running) { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame) } return }
      Promise.resolve(stages[i]()).then(() => { if (!disposed) step(i + 1) }, () => { /* the static P stays */ })
    })
  }
  step(0)

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
  let scroll = 0
  let assembled = 0
  let raf = 0
  let running = false
  let born = -1
  let first = true
  let last = 0

  function frame(now: number) {
    if (!running || !ready || !mark) return
    raf = requestAnimationFrame(frame)
    if (born < 0) born = now
    const t = (now - born) / 1000
    const dt = Math.min(0.05, (now - (last || now)) / 1000)
    last = now
    // Assembly: the P rises, turns to the viewer and gains its depth.
    const a = assembly === 'manual' ? easeOut(assembled / 0.8) : easeOut(t / 1.2)
    mark.scale.z = 0.08 + 0.92 * a
    mark.position.y = -14 * (1 - a)
    mark.rotation.y = 1.1 * (1 - a)
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 4)
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 4)
    root.rotation.y = -0.42 + Math.sin(t * 0.35) * 0.22 + pointer.x * 0.35 + scroll * 1.3
    root.rotation.x = -0.16 + Math.sin(t * 0.27) * 0.07 - pointer.y * 0.18 + scroll * 0.25
    root.position.y = scroll * 10
    camera.position.z = 150 + scroll * 40
    renderer.render(scene, camera)
    if (first) { first = false; onFirstFrame() }
  }

  return {
    start() { if (running) return; running = true; last = 0; raf = requestAnimationFrame(frame) },
    stop() { running = false; cancelAnimationFrame(raf) },
    setPointer(x, y) { pointer.tx = x; pointer.ty = y },
    setScroll(p) { scroll = Math.min(1, Math.max(0, p)) },
    setAssemble(p) { assembled = Math.min(1, Math.max(0, p)) },
    resize(width, height) {
      renderer.setSize(width, height, false)
      camera.aspect = width / Math.max(1, height)
      camera.updateProjectionMatrix()
    },
    dispose() {
      disposed = true
      running = false
      cancel()
      cancelAnimationFrame(raf)
      geometry?.dispose(); metal?.dispose(); brushed?.dispose(); env?.dispose(); pmrem?.dispose(); room?.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
