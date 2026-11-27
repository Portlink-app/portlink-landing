/**
 * Procedural Berth Link sculpture (DIRECTION.md, motion ruling 27.11.2026). Imported lazily by the
 * showreel driver only when motion is allowed and the finale is near; nothing here runs on the
 * server. Assembly runs once on its own ('time') or follows the scroll ('manual'). Geometry is extruded from the canonical rectangles in lib/brand/portlink-symbol.ts
 * (each bracket as one unioned outline, never overlapping boxes), so the silhouette is the symbol.
 * Brushed metal brackets, a cyan gangway, navy ground supplied by the stage. No model file.
 *
 * The render loop runs only between start() and stop(); dispose() frees every GPU resource.
 */
import {
  ACESFilmicToneMapping, CanvasTexture, Color, DirectionalLight, ExtrudeGeometry, Group, Mesh,
  MeshPhysicalMaterial, PerspectiveCamera, PMREMGenerator, RepeatWrapping, Scene, Shape, SRGBColorSpace,
  Vector2, WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { berthLink } from '@/lib/brand/portlink-symbol'

type Point = readonly [number, number]
// Symbol space is 64 units, y down; the scene is centred, y up.
const toScene = ([x, y]: Point) => new Vector2(x - 32, 32 - y)
const quayOutline: Point[] = [[8, 8], [32, 8], [32, 16], [16, 16], [16, 40], [32, 40], [32, 48], [8, 48]]
const vesselOutline: Point[] = [[32, 16], [56, 16], [56, 56], [32, 56], [32, 48], [48, 48], [48, 24], [32, 24]]

function shape(points: Point[]) {
  const s = new Shape(points.map(toScene))
  s.closePath()
  return s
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

export type BerthLinkScene = {
  start(): void
  stop(): void
  setPointer(x: number, y: number): void
  setScroll(progress: number): void
  /** Only with assembly 'manual': 0 apart, 1 joined (brackets close, then the gangway extends). */
  setAssemble(progress: number): void
  resize(width: number, height: number): void
  dispose(): void
}

export function createBerthLinkScene(canvas: HTMLCanvasElement, { pixelRatio, onFirstFrame, assembly = 'time' }: { pixelRatio: number; onFirstFrame: () => void; assembly?: 'time' | 'manual' }): BerthLinkScene {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(pixelRatio)
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.82

  const scene = new Scene()
  const pmrem = new PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const env = pmrem.fromScene(room, 0.04).texture
  scene.environment = env
  scene.environmentIntensity = 0.55

  const camera = new PerspectiveCamera(30, 1, 1, 400)
  camera.position.set(0, 0, 150)

  const { near, far, bevel, segments } = berthLink.extrusion
  const extrude = { depth: far - near - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: segments, curveSegments: 1 }
  const brushed = brushedTexture()
  const metal = new MeshPhysicalMaterial({ color: new Color('#9ca8b6'), metalness: 1, roughness: 0.36, roughnessMap: brushed, bumpMap: brushed, bumpScale: 0.25, anisotropy: 0.8, envMapIntensity: 0.75, clearcoat: 0.25, clearcoatRoughness: 0.3 })
  const cyan = new MeshPhysicalMaterial({ color: new Color(berthLink.variants.brand.link), emissive: new Color('#0f7d8c'), emissiveIntensity: 0.55, metalness: 0.2, roughness: 0.25, envMapIntensity: 0.5, clearcoat: 1 })

  const quayGeo = new ExtrudeGeometry(shape(quayOutline), extrude).translate(0, 0, near + bevel)
  const vesselGeo = new ExtrudeGeometry(shape(vesselOutline), extrude).translate(0, 0, near + bevel)
  const [gx, gy, gw, gh] = berthLink.gangway
  // Gangway origin on its quay end, so it can extend towards the vessel.
  const gangwayGeo = new ExtrudeGeometry(shape([[gx, gy], [gx + gw, gy], [gx + gw, gy + gh], [gx, gy + gh]]), { ...extrude, depth: extrude.depth * 0.7 })
    .translate(-(gx - 32), 0, (near + bevel) * 0.7)

  const quay = new Mesh(quayGeo, metal)
  const vessel = new Mesh(vesselGeo, metal)
  const gangway = new Mesh(gangwayGeo, cyan)
  gangway.position.x = gx - 32
  const root = new Group()
  root.add(quay, vessel, gangway)
  scene.add(root)

  const key = new DirectionalLight('#ffffff', 1.1)
  key.position.set(50, 70, 90)
  const rim = new DirectionalLight(new Color(berthLink.variants.brand.link), 1.1)
  rim.position.set(-70, -30, 40)
  scene.add(key, rim)

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
  let scroll = 0
  let assembled = 0
  let raf = 0
  let running = false
  let born = -1
  let first = true
  let last = 0

  function frame(now: number) {
    if (!running) return
    raf = requestAnimationFrame(frame)
    if (born < 0) born = now
    const t = (now - born) / 1000
    const dt = Math.min(0.05, (now - (last || now)) / 1000)
    last = now
    // Assembly, once: brackets close in, then the gangway extends between them.
    const a = assembly === 'manual' ? easeOut(assembled / 0.6) : easeOut(t / 1.1)
    quay.position.x = -14 * (1 - a)
    vessel.position.x = 14 * (1 - a)
    quay.rotation.z = -0.12 * (1 - a)
    vessel.rotation.z = 0.12 * (1 - a)
    gangway.scale.x = Math.max(0.001, assembly === 'manual' ? easeOut((assembled - 0.55) / 0.45) : easeOut((t - 0.75) / 0.6))
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 4)
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 4)
    root.rotation.y = -0.58 + Math.sin(t * 0.35) * 0.26 + pointer.x * 0.35 + scroll * 1.3
    root.rotation.x = -0.26 + Math.sin(t * 0.27) * 0.08 - pointer.y * 0.18 + scroll * 0.25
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
      running = false
      cancelAnimationFrame(raf)
      quayGeo.dispose(); vesselGeo.dispose(); gangwayGeo.dispose()
      metal.dispose(); cyan.dispose(); brushed.dispose(); env.dispose(); pmrem.dispose(); room.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
