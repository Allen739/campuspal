/// <reference types="phaser" />
import { init, frame } from '../play/app.mjs'

// Draw at device resolution within a mobile texture budget. No physics depends on display Hz.
const screenCanvas = document.querySelector<HTMLCanvasElement>('#world')!
const dimensions = () => {
  const w = innerWidth,
    h = innerHeight,
    r = Math.min(devicePixelRatio || 1, 2, Math.sqrt(1600000 / (w * h)))
  return { w, h, x: Math.round(w * r), y: Math.round(h * r) }
}
function paint(c: CanvasRenderingContext2D, delta: number) {
  const { w, h } = dimensions()
  c.setTransform(c.canvas.width / w, 0, 0, c.canvas.height / h, 0, 0)
  frame(c, w, h, Math.min(0.1, delta / 1000))
}
function startPhaser() {
  class Islands extends Phaser.Scene {
    surface!: Phaser.Textures.CanvasTexture
    layer!: Phaser.GameObjects.Image
    create() {
      screenCanvas.dataset.engine = 'phaser'
      const { x, y } = dimensions()
      this.surface = this.textures.createCanvas('islands', x, y)!
      this.layer = this.add.image(0, 0, 'islands').setOrigin(0)
      const renderer = this.game.renderer
      if (renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer) {
        // A single pass keeps the warm highlights and cool corners off the DOM controls.
        const lens = new Phaser.Renderer.WebGL.Pipelines.SinglePipeline({
          game: this.game,
          fragShader: `
     precision mediump float;
     uniform sampler2D uMainSampler;
     varying vec2 outTexCoord;
     void main(){
       vec2 uv=outTexCoord;
       vec4 base=texture2D(uMainSampler,uv);
       vec2 edge=uv-vec2(.5);
       float shade=smoothstep(.14,.52,dot(edge,edge));
       float sun=1.0-smoothstep(.0,.44,distance(uv,vec2(.78,.26)));
       vec3 col=base.rgb*mix(vec3(1.),vec3(.83,.89,.97),shade);
       col+=sun*vec3(.042,.021,.004)*smoothstep(.4,.9,base.g);
       gl_FragColor=vec4(col,base.a);
     }`,
        })
        renderer.pipelines.add('IslandLight', lens)
        this.layer.setPipeline('IslandLight')
      }
      init((event: string) => {
        if (event === 'hit') this.cameras.main.shake(135, 0.008)
        else this.cameras.main.flash(190, 255, 244, 180)
      })
    }
    update(_time: number, delta: number) {
      const { x, y } = dimensions()
      if (this.surface.width !== x || this.surface.height !== y) {
        this.scale.resize(x, y)
        this.surface.setSize(x, y)
        this.layer.setSizeToFrame()
      }
      paint(this.surface.getContext(), delta)
      if (this.game.renderer.type === Phaser.WEBGL) this.surface.refresh()
    }
  }
  const { x, y } = dimensions()
  new Phaser.Game({
    type: document.createElement('canvas').getContext('webgl') ? Phaser.WEBGL : Phaser.CANVAS,
    canvas: screenCanvas,
    width: x,
    height: y,
    scene: Islands,
    backgroundColor: '#6ed5ff',
    banner: false,
    scale: { mode: Phaser.Scale.NONE },
    fps: { target: 60, smoothStep: false },
    input: { mouse: false, touch: false, keyboard: false, gamepad: false },
    audio: { noAudio: true },
    render: { antialias: true, transparent: false, roundPixels: false, clearBeforeRender: true },
  })
}
// On restricted networks the downloadable edition still runs without a CDN.
function fallback() {
  const c = screenCanvas.getContext('2d', { alpha: false })!
  init(() => {})
  let prior = performance.now()
  function loop(now: number) {
    const { x, y } = dimensions()
    if (screenCanvas.width !== x || screenCanvas.height !== y) {
      screenCanvas.width = x
      screenCanvas.height = y
    }
    paint(c, now - prior)
    prior = now
    requestAnimationFrame(loop)
  }
  requestAnimationFrame(loop)
}
let started = false
function boot() {
  if (started) return
  started = true
  if (typeof Phaser === 'undefined') fallback()
  else startPhaser()
}
const script = document.createElement('script')
const native = location.hostname === 'localhost' && location.protocol === 'https:'
script.src = native
  ? 'phaser.min.js'
  : 'https://cdn.jsdelivr.net/npm/phaser@3.90.0/dist/phaser.min.js'
if (!native) {
  script.crossOrigin = 'anonymous'
  script.integrity = 'sha384-AvQiDMZAVLda3VtAoU5MCfBz8pzXhteb2CiUJeKBmPlWzpXj1uJ96Km11+YuFNu/'
}
script.onload = script.onerror = boot
document.head.appendChild(script)
setTimeout(boot, 2200)
