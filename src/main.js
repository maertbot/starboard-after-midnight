import './style.css'

document.querySelector('#app').innerHTML = `
  <canvas id="scene"></canvas>
  <div class="frame-lines" aria-hidden="true">
    <span></span><span></span><span></span>
  </div>
  <div class="hud hud-top">
    <div class="brand">
      <span class="kicker" id="phase">Moonlit approach</span>
      <h1>Starboard, After Midnight</h1>
      <p id="subtitle">A lone solar clipper turns impossible night into music. Thread the gates. Keep the phrase alive.</p>
      <div class="phrasebar-wrap">
        <span>Phrase</span>
        <div class="phrasebar"><i id="phraseFill"></i></div>
      </div>
    </div>
    <div class="scoreboard">
      <div><span>Score</span><strong id="score">0</strong></div>
      <div><span>Combo</span><strong id="combo">x1.0</strong></div>
      <div><span>Hull</span><strong id="hull">100%</strong></div>
      <div><span>Route</span><strong id="routeLabel">Center line</strong></div>
    </div>
  </div>
  <div class="hud hud-bottom">
    <div class="controls">
      <span>Steer A/D</span>
      <span>Thrust W</span>
      <span>Brake Shift</span>
      <span>Pulse Space</span>
      <span>Reset R</span>
    </div>
    <div id="status">Find the first halo. Skim clean lines. Let the sky do the talking.</div>
  </div>
  <div class="intro" id="intro">
    <div class="intro-panel">
      <div class="intro-kicker">Nocturne flight</div>
      <h2>Sail the bright line. Then choose how dangerous to make it.</h2>
      <ol class="intro-steps">
        <li><b>Thread cyan, gold, and white figures</b> to keep the phrase alive.</li>
        <li><b>Gold accents reward precision, white silence gates reward restraint, and split voices ask you to choose.</b></li>
        <li><b>The first 12 seconds are kind but not automatic</b> — you still need one small correction to claim the opening glow.</li>
      </ol>
      <p>This wave adds audible harmony, branch identity, a stricter opening lane, and a final release if you carry enough integrity into the last tack.</p>
      <button id="launch">Begin the run</button>
    </div>
  </div>
`

const canvas = document.querySelector('#scene')
const ctx = canvas.getContext('2d')
const scoreEl = document.querySelector('#score')
const comboEl = document.querySelector('#combo')
const hullEl = document.querySelector('#hull')
const routeLabelEl = document.querySelector('#routeLabel')
const statusEl = document.querySelector('#status')
const subtitleEl = document.querySelector('#subtitle')
const phaseEl = document.querySelector('#phase')
const introEl = document.querySelector('#intro')
const launchBtn = document.querySelector('#launch')
const phraseFillEl = document.querySelector('#phraseFill')

const DPR = Math.min(window.devicePixelRatio || 1, 2)
const TAU = Math.PI * 2
const keys = new Set()
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const lerp = (a, b, t) => a + (b - a) * t
const smooth = (a, b, t) => a + (b - a) * clamp(t, 0, 1)

const PHASES = [
  { name: 'Moonlit approach', start: 0, end: 18, subtitle: 'A readable opening phrase. One correction earns the first lantern bloom.' },
  { name: 'Choral wake', start: 18, end: 42, subtitle: 'Routes fork into left voice and right voice. Choose style, not just survival.' },
  { name: 'Cathedral rings', start: 42, end: 68, subtitle: 'Long sustains, silence windows, and heavier corridor architecture.' },
  { name: 'Midnight tack', start: 68, end: 94, subtitle: 'The dangerous climb. Carry phrase integrity to the release.' },
  { name: 'Release', start: 94, end: 104, subtitle: 'If the line holds, the sky finally answers all at once.' },
]

const ROUTE_TINTS = {
  neutral: { hue: 190, name: 'Center line', desc: 'Balanced tone.' },
  port: { hue: 196, name: 'Port voice', desc: 'Safer, cooler, sustaining.' },
  starboard: { hue: 34, name: 'Starboard voice', desc: 'Hotter, riskier, accent-heavy.' },
}

const state = {
  t: 0,
  width: 0,
  height: 0,
  started: false,
  runTime: 0,
  score: 0,
  combo: 1,
  hull: 100,
  pulse: 0,
  pulseCooldown: 0,
  gateStreak: 0,
  bestStreak: 0,
  heroGlow: 0,
  impactFlash: 0,
  tutorialTimer: 0,
  aura: 0,
  phase: 'Moonlit approach',
  phraseProgress: 0,
  phraseIndex: 0,
  currentPattern: 'arrival',
  chapterTransition: 0,
  camera: { x: 0, y: 0, driftX: 0, driftY: 0, zoom: 1 },
  routeBias: 'neutral',
  routeBiasTimer: 0,
  releaseReady: 0,
  cadenceIntegrity: 1,
  silenceMeter: 0,
  silencePenaltyFlash: 0,
  earlyAgencyConfirmed: false,
  lastGateAt: -10,
  corridorLean: 0,
  worldPulse: 0,
  climaxFlash: 0,
  climaxResolved: false,
  ship: {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    angle: -0.18,
    roll: 0,
    bob: 0,
    trail: [],
    glowTrail: [],
  },
  stars: [],
  cloudsFar: [],
  cloudsNear: [],
  dustBack: [],
  dustFront: [],
  gates: [],
  debris: [],
  rewards: [],
  pulses: [],
}

const audio = {
  ctx: null,
  master: null,
  padGain: null,
  droneGain: null,
  hissGain: null,
  filter: null,
  started: false,
}

window.__starboardState = state
window.__starboardDebug = {
  reset: () => resetRun(),
  nudgeSuccess: () => {
    const gate = state.gates.find((g) => !g.passed && !g.branchGhost)
    if (!gate) return false
    state.ship.x = gate.x
    state.ship.y = gate.y
    return true
  },
  aura: () => {
    state.heroGlow = 1
    state.combo = 5
    state.gateStreak = 8
    state.phraseProgress = 0.9
    state.releaseReady = 0.95
    state.routeBias = 'starboard'
  },
}

function ensureAudio() {
  if (audio.started) return
  const AudioCtx = window.AudioContext || window.webkitAudioContext
  if (!AudioCtx) return
  audio.ctx = new AudioCtx()
  audio.master = audio.ctx.createGain()
  audio.master.gain.value = 0.18
  audio.filter = audio.ctx.createBiquadFilter()
  audio.filter.type = 'lowpass'
  audio.filter.frequency.value = 950
  audio.filter.Q.value = 0.6
  audio.padGain = audio.ctx.createGain()
  audio.padGain.gain.value = 0
  audio.droneGain = audio.ctx.createGain()
  audio.droneGain.gain.value = 0.08
  audio.hissGain = audio.ctx.createGain()
  audio.hissGain.gain.value = 0.004

  const drone = audio.ctx.createOscillator()
  drone.type = 'triangle'
  drone.frequency.value = 110
  drone.connect(audio.droneGain)
  drone.start()

  const pad1 = audio.ctx.createOscillator()
  pad1.type = 'sine'
  pad1.frequency.value = 220
  const pad2 = audio.ctx.createOscillator()
  pad2.type = 'sine'
  pad2.frequency.value = 277.18
  const pad3 = audio.ctx.createOscillator()
  pad3.type = 'triangle'
  pad3.frequency.value = 329.63
  ;[pad1, pad2, pad3].forEach((osc) => {
    osc.connect(audio.padGain)
    osc.start()
  })

  const noise = audio.ctx.createBufferSource()
  const buffer = audio.ctx.createBuffer(1, audio.ctx.sampleRate * 2, audio.ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.7
  noise.buffer = buffer
  noise.loop = true
  const hissFilter = audio.ctx.createBiquadFilter()
  hissFilter.type = 'bandpass'
  hissFilter.frequency.value = 900
  hissFilter.Q.value = 0.8
  noise.connect(hissFilter)
  hissFilter.connect(audio.hissGain)
  noise.start()

  audio.padGain.connect(audio.filter)
  audio.droneGain.connect(audio.filter)
  audio.hissGain.connect(audio.filter)
  audio.filter.connect(audio.master)
  audio.master.connect(audio.ctx.destination)
  audio.started = true
}

function pulseTone(freq = 220, duration = 0.18, type = 'sine', gain = 0.06) {
  if (!audio.ctx) return
  const osc = audio.ctx.createOscillator()
  const g = audio.ctx.createGain()
  osc.type = type
  osc.frequency.value = freq
  g.gain.setValueAtTime(0.0001, audio.ctx.currentTime)
  g.gain.exponentialRampToValueAtTime(gain, audio.ctx.currentTime + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, audio.ctx.currentTime + duration)
  osc.connect(g)
  g.connect(audio.master)
  osc.start()
  osc.stop(audio.ctx.currentTime + duration + 0.03)
}

function audioUpdate() {
  if (!audio.ctx) return
  if (audio.ctx.state === 'suspended' && state.started) audio.ctx.resume()
  const route = ROUTE_TINTS[state.routeBias]
  const aura = clamp(state.aura, 0, 1)
  audio.padGain.gain.setTargetAtTime(0.012 + aura * 0.035 + state.releaseReady * 0.045, audio.ctx.currentTime, 0.12)
  audio.droneGain.gain.setTargetAtTime(0.05 + (1 - state.cadenceIntegrity) * 0.02, audio.ctx.currentTime, 0.18)
  audio.hissGain.gain.setTargetAtTime(0.003 + (1 - state.cadenceIntegrity) * 0.014 + state.silencePenaltyFlash * 0.01, audio.ctx.currentTime, 0.15)
  audio.filter.frequency.setTargetAtTime(720 + aura * 420 + state.releaseReady * 900 + (route.hue === 34 ? 220 : 0), audio.ctx.currentTime, 0.18)
}

function resize() {
  const w = window.innerWidth
  const h = window.innerHeight
  canvas.width = Math.floor(w * DPR)
  canvas.height = Math.floor(h * DPR)
  canvas.style.width = `${w}px`
  canvas.style.height = `${h}px`
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0)
  state.width = w
  state.height = h
  seedField()
  resetRun(false)
}

function seedField() {
  state.stars = Array.from({ length: 280 }, () => ({
    x: Math.random() * state.width,
    y: Math.random() * state.height,
    r: 0.3 + Math.random() * 1.8,
    a: 0.18 + Math.random() * 0.72,
    tw: 0.4 + Math.random() * 2.6,
    depth: 0.15 + Math.random() * 0.85,
  }))

  const makeCloud = (count, near = false) => Array.from({ length: count }, (_, i) => ({
    x: state.width * (-0.1 + i / count * 1.25) + (Math.random() - 0.5) * 220,
    y: state.height * (near ? 0.2 : 0.12) + Math.random() * state.height * (near ? 0.55 : 0.42),
    rx: (near ? 170 : 240) + Math.random() * (near ? 220 : 280),
    ry: (near ? 50 : 80) + Math.random() * (near ? 90 : 130),
    hue: near ? 248 + Math.random() * 42 : 228 + Math.random() * 36,
    alpha: (near ? 0.03 : 0.02) + Math.random() * 0.03,
    drift: (near ? 8 : 4) + Math.random() * (near ? 9 : 5),
    wobble: Math.random() * TAU,
  }))

  state.cloudsFar = makeCloud(8, false)
  state.cloudsNear = makeCloud(7, true)

  const makeDust = (count, front = false) => Array.from({ length: count }, () => ({
    x: Math.random() * state.width,
    y: Math.random() * state.height,
    vx: (front ? 18 : 6) + Math.random() * (front ? 26 : 10),
    vy: (Math.random() - 0.5) * (front ? 6 : 2),
    size: (front ? 1.2 : 0.6) + Math.random() * (front ? 2.2 : 1.6),
    alpha: (front ? 0.06 : 0.03) + Math.random() * (front ? 0.06 : 0.04),
  }))

  state.dustBack = makeDust(90, false)
  state.dustFront = makeDust(44, true)
}

function resetRun(updateStatus = true) {
  const ship = state.ship
  ship.x = state.width * 0.28
  ship.y = state.height * 0.585
  ship.vx = 1.95
  ship.vy = -0.02
  ship.angle = -0.12
  ship.roll = 0
  ship.bob = 0
  ship.trail = []
  ship.glowTrail = []
  state.score = 0
  state.combo = 1
  state.hull = 100
  state.pulse = 0
  state.pulseCooldown = 0
  state.gateStreak = 0
  state.heroGlow = 0.08
  state.impactFlash = 0
  state.tutorialTimer = 0
  state.aura = 0
  state.phase = 'Moonlit approach'
  state.bestStreak = 0
  state.runTime = 0
  state.phraseProgress = 0
  state.phraseIndex = 0
  state.currentPattern = 'arrival'
  state.chapterTransition = 1
  state.routeBias = 'neutral'
  state.routeBiasTimer = 0
  state.releaseReady = 0
  state.cadenceIntegrity = 1
  state.silenceMeter = 0
  state.silencePenaltyFlash = 0
  state.earlyAgencyConfirmed = false
  state.lastGateAt = -10
  state.corridorLean = 0
  state.worldPulse = 0
  state.climaxFlash = 0
  state.climaxResolved = false
  spawnGates()
  spawnDebris()
  state.rewards = []
  state.pulses = []
  syncHud()
  if (updateStatus) setStatus('Run reset. First phrase is gentle, but you still need to claim it.', 'Moonlit approach')
}

function setStatus(message, phase = state.phase) {
  statusEl.textContent = message
  phaseEl.textContent = phase
  state.phase = phase
}

function phaseForTime(t) {
  return PHASES.find((p) => t >= p.start && t < p.end) || PHASES[PHASES.length - 1]
}

function laneY(normalized) {
  return state.height * clamp(normalized, 0.18, 0.84)
}

function spawnGates() {
  state.gates = []
  const phase = phaseForTime(state.runTime)
  const pattern = buildPattern(phase, state.phraseIndex++, state.width * 0.56)
  for (const gate of pattern) state.gates.push(gate)
}

function buildPattern(phase, phraseIndex, startX) {
  const routes = {
    arrival: [0.58, 0.54, 0.5],
    rise: [0.61, 0.55, 0.49, 0.43],
    fall: [0.43, 0.48, 0.54, 0.61],
    weave: [0.55, 0.44, 0.58, 0.46, 0.6],
    sustain: [0.5, 0.48, 0.49, 0.52],
    silence: [0.54, 0.52, 0.5, 0.5],
    split: [0.56, 0.48, 0.6, 0.44],
    tack: [0.62, 0.53, 0.42, 0.49, 0.66],
    climax: [0.6, 0.52, 0.47, 0.44, 0.4],
  }

  const phraseSeed = phraseIndex % 8
  let key = 'arrival'
  if (phase.name === 'Moonlit approach') key = phraseIndex < 2 ? 'arrival' : phraseSeed % 2 ? 'rise' : 'fall'
  if (phase.name === 'Choral wake') key = ['weave', 'split', 'rise'][phraseSeed % 3]
  if (phase.name === 'Cathedral rings') key = ['sustain', 'silence', 'split'][phraseSeed % 3]
  if (phase.name === 'Midnight tack') key = ['tack', 'split', 'silence'][phraseSeed % 3]
  if (phase.name === 'Release') key = 'climax'
  state.currentPattern = key

  const route = routes[key]
  const gates = []
  let x = startX
  route.forEach((ny, i) => {
    const firstTeachingGate = phase.name === 'Moonlit approach' && phraseIndex === 0 && i === 0
    const secondTeachingGate = phase.name === 'Moonlit approach' && phraseIndex === 0 && i === 1
    const longArc = key === 'sustain' && i < route.length - 1
    const silence = key === 'silence' && i > 0 && i < route.length - 1
    const branch = key === 'split' && i === 1
    const accent = key === 'tack' && (i === 0 || i === route.length - 1)
    const climax = key === 'climax' && i >= route.length - 2
    const spacingBase = phase.name === 'Moonlit approach' ? 182 : phase.name === 'Choral wake' ? 164 : phase.name === 'Cathedral rings' ? 150 : 146
    x += spacingBase + (longArc ? 24 : 0) + (branch ? 22 : 0) + (silence ? 18 : 0) + (firstTeachingGate ? 14 : 0)
    gates.push(makeGate({
      x,
      y: laneY(ny + (secondTeachingGate ? -0.04 : firstTeachingGate ? 0.03 : 0)),
      idx: phraseIndex * 10 + i,
      style: firstTeachingGate ? 'tutorial' : secondTeachingGate ? 'accent' : longArc ? 'sustain' : silence ? 'silence' : branch ? 'split' : climax ? 'crescendo' : accent ? 'crescendo' : i === route.length - 1 ? 'accent' : 'halo',
      intense: phase.name === 'Midnight tack' || accent || climax,
      sequenceIndex: i,
      sequenceLength: route.length,
      branch,
      routeTag: phase.name === 'Choral wake' || phase.name === 'Midnight tack'
        ? (i % 2 === 0 ? 'port' : 'starboard')
        : (climax ? 'starboard' : 'neutral'),
      teachOffset: secondTeachingGate ? -0.04 : firstTeachingGate ? 0.03 : 0,
      releaseGate: phase.name === 'Release' && i === route.length - 1,
    }))
    if (branch) {
      gates.push(makeGate({
        x: x + 34,
        y: laneY(clamp(ny - 0.12, 0.24, 0.76)),
        idx: phraseIndex * 10 + i + 100,
        style: 'branchGhost',
        intense: false,
        sequenceIndex: i,
        sequenceLength: route.length,
        routeTag: 'port',
      }))
      gates.push(makeGate({
        x: x + 36,
        y: laneY(clamp(ny + 0.12, 0.24, 0.76)),
        idx: phraseIndex * 10 + i + 101,
        style: 'branchGhost',
        intense: false,
        sequenceIndex: i,
        sequenceLength: route.length,
        routeTag: 'starboard',
      }))
    }
  })
  return gates
}

function makeGate({ x, y, idx, style = 'halo', intense = false, sequenceIndex = 0, sequenceLength = 1, branch = false, routeTag = 'neutral', teachOffset = 0, releaseGate = false }) {
  const cadence = idx % 3
  const radius = style === 'sustain' ? 68 : style === 'silence' ? 58 : style === 'branchGhost' ? 34 : style === 'tutorial' ? 60 : 54 + cadence * 8 + (intense ? 6 : 0)
  const hue = style === 'accent' || style === 'crescendo'
    ? 38 + Math.random() * 16
    : style === 'silence'
      ? 190 + Math.random() * 10
      : style === 'branchGhost'
        ? (routeTag === 'port' ? 192 : 32)
        : 184 + Math.random() * 24
  return {
    x,
    y,
    r: radius,
    thickness: style === 'sustain' ? 16 : style === 'silence' ? 12 : intense ? 14 : 10,
    hue,
    bob: Math.random() * TAU,
    passed: false,
    tilt: (Math.random() - 0.5) * 0.35,
    style,
    spin: (Math.random() - 0.5) * 0.3,
    pulse: Math.random() * TAU,
    sequenceIndex,
    sequenceLength,
    branch,
    routeTag,
    teachOffset,
    releaseGate,
    branchGhost: style === 'branchGhost',
  }
}

function spawnDebris() {
  state.debris = Array.from({ length: 9 }, (_, i) => {
    const family = i % 3
    return {
      x: state.width * 0.9 + i * 240 + Math.random() * 180,
      y: laneY(0.24 + Math.random() * 0.5),
      w: family === 0 ? 110 + Math.random() * 50 : family === 1 ? 62 + Math.random() * 28 : 44 + Math.random() * 18,
      h: family === 0 ? 12 + Math.random() * 12 : family === 1 ? 20 + Math.random() * 14 : 42 + Math.random() * 20,
      angle: Math.random() * TAU,
      spin: (Math.random() - 0.5) * 0.2,
      depth: 0.8 + Math.random() * 0.7,
      family,
    }
  })
}

function syncHud() {
  scoreEl.textContent = Math.round(state.score).toString()
  comboEl.textContent = `x${state.combo.toFixed(1)}`
  hullEl.textContent = `${Math.max(0, Math.round(state.hull))}%`
  routeLabelEl.textContent = ROUTE_TINTS[state.routeBias].name
  phraseFillEl.style.transform = `scaleX(${clamp(state.phraseProgress, 0.02, 1)})`
  subtitleEl.textContent = state.started
    ? `${phaseForTime(state.runTime).subtitle} Best phrase ${state.bestStreak} · Pattern ${state.currentPattern} · Integrity ${Math.round(state.cadenceIntegrity * 100)}%.`
    : 'A lone solar clipper turns impossible night into music. Thread the gates. Keep the phrase alive.'
}

function startRun() {
  ensureAudio()
  state.started = true
  introEl.classList.add('hidden')
  setStatus('Take one small correction into the first halo. That first bloom is yours to earn.', 'Moonlit approach')
}

launchBtn.addEventListener('click', startRun)
window.addEventListener('pointerdown', () => {
  if (!state.started) startRun()
}, { once: true })
window.addEventListener('resize', resize)
window.addEventListener('keydown', (e) => {
  if (['KeyA', 'KeyD', 'KeyW', 'ShiftLeft', 'ShiftRight', 'Space'].includes(e.code)) e.preventDefault()
  keys.add(e.code)
  if (!state.started && ['KeyA', 'KeyD', 'KeyW', 'Space'].includes(e.code)) startRun()
  if (e.code === 'KeyR') resetRun()
})
window.addEventListener('keyup', (e) => keys.delete(e.code))

function update(dt) {
  state.t += dt
  const ship = state.ship
  state.tutorialTimer += dt

  if (!state.started) {
    state.camera.driftX = smooth(state.camera.driftX, Math.cos(state.t * 0.32) * 10, dt * 0.8)
    state.camera.driftY = smooth(state.camera.driftY, Math.sin(state.t * 0.28) * 8, dt * 0.8)
    state.camera.zoom = smooth(state.camera.zoom, 1.008, dt * 0.6)
    updateDust(dt * 0.35)
    updateRewards(dt)
    syncHud()
    return
  }

  state.runTime += dt
  const phase = phaseForTime(state.runTime)
  if (phase.name !== state.phase && state.chapterTransition <= 0) {
    state.chapterTransition = 1
    setStatus(chapterMessage(phase.name), phase.name)
    state.rewards.push({ x: state.width * 0.52, y: state.height * 0.28, text: phase.name.toUpperCase(), life: 1.8, hue: 44, big: true })
    pulseTone(phase.name === 'Release' ? 523.25 : phase.name === 'Midnight tack' ? 392 : 261.63, 0.4, 'triangle', 0.08)
  }
  state.chapterTransition = Math.max(0, state.chapterTransition - dt * 0.45)

  const turn = (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0)
  const thrusting = keys.has('KeyW')
  const braking = keys.has('ShiftLeft') || keys.has('ShiftRight')
  const overworking = Math.abs(turn) > 0 && thrusting
  const grace = clamp(1 - state.runTime / 12, 0, 1)

  ship.angle += turn * dt * (1.72 + state.combo * 0.03)
  ship.roll = smooth(ship.roll, turn * 0.42, dt * 5)
  ship.bob += dt * (1.5 + Math.min(2, ship.vx * 0.06))

  if (thrusting) {
    ship.vx += Math.cos(ship.angle) * dt * 15.4
    ship.vy += Math.sin(ship.angle) * dt * 14.2
  }
  if (braking) {
    ship.vx *= 1 - dt * 1.6
    ship.vy *= 1 - dt * 1.6
  }

  const targetCruise = 2.2 + state.combo * 0.18 + Math.min(0.36, state.runTime / 120)
  ship.vx += (targetCruise - ship.vx) * dt * 0.48
  ship.vy += Math.sin(state.t * 0.9) * 0.015
  ship.vx *= 0.9974
  ship.vy *= 0.9964

  if (keys.has('Space') && state.pulseCooldown <= 0) {
    state.pulse = 1
    state.pulseCooldown = 1.35
    state.pulses.push({ life: 1, x: ship.x, y: ship.y })
    pulseTone(164.81, 0.22, 'sawtooth', 0.045)
    setStatus('Pulse out. The wrecks step back and the measure clears.', state.combo >= 3 ? 'Choral wake' : phase.name)
    for (const debris of state.debris) {
      const dx = debris.x - ship.x
      const dy = debris.y - ship.y
      const dist = Math.hypot(dx, dy)
      if (dist < 210) {
        debris.x += (dx / Math.max(dist, 1)) * 92
        debris.y += (dy / Math.max(dist, 1)) * 84
      }
    }
  }
  state.pulse = Math.max(0, state.pulse - dt * 1.8)
  state.pulseCooldown -= dt
  state.heroGlow = Math.max(0, state.heroGlow - dt * 0.075)
  state.impactFlash = Math.max(0, state.impactFlash - dt * 1.5)
  state.silencePenaltyFlash = Math.max(0, state.silencePenaltyFlash - dt * 1.4)
  state.climaxFlash = Math.max(0, state.climaxFlash - dt * 0.55)
  state.worldPulse = Math.max(0, state.worldPulse - dt * 0.7)
  state.routeBiasTimer = Math.max(0, state.routeBiasTimer - dt)
  if (state.routeBiasTimer <= 0 && state.routeBias !== 'neutral' && phase.name !== 'Release') state.routeBias = 'neutral'

  state.aura = smooth(state.aura, clamp((state.combo - 1) / 4 + state.releaseReady * 0.3, 0, 1), dt * 1.5)
  state.cadenceIntegrity = clamp(state.cadenceIntegrity + dt * 0.012 - (overworking ? dt * 0.018 : 0), 0.28, 1)

  ship.x += ship.vx
  ship.y += ship.vy

  const corridorCenter = laneY(0.51 + Math.sin(state.runTime * 0.08) * 0.03 + state.corridorLean)
  const topMargin = laneY(0.18)
  const bottomMargin = laneY(0.82)
  ship.vy += (corridorCenter - ship.y) * dt * 0.028 * grace

  if (ship.y < topMargin) {
    ship.y = topMargin
    ship.vy *= -0.24
    if (grace < 0.15) damage(7, 'Too high into the black. Bring her back to the painted lane.')
  }
  if (ship.y > bottomMargin) {
    ship.y = bottomMargin
    ship.vy *= -0.24
    if (grace < 0.15) damage(7, 'Atmosphere on the keel. Lift back into cleaner water.')
  }

  state.camera.driftX = smooth(state.camera.driftX, (ship.vx - 2.8) * 20 + Math.cos(state.t * 0.25) * 10, dt * 1.5)
  state.camera.driftY = smooth(state.camera.driftY, (ship.y - state.height * 0.54) * 0.16 + Math.sin(state.t * 0.35) * 6, dt * 1.8)
  state.camera.zoom = smooth(state.camera.zoom, 1 + state.aura * 0.02 + (phase.name === 'Midnight tack' ? 0.012 : 0) + state.climaxFlash * 0.02, dt * 2)

  const trailHue = lerp(38, ROUTE_TINTS[state.routeBias].hue, clamp((state.combo - 1) / 4 + state.releaseReady * 0.2, 0, 1))
  ship.trail.push({ x: ship.x, y: ship.y, life: 1, hue: trailHue + Math.sin(state.t * 4 + ship.x * 0.01) * 8, width: 1.4 + state.combo * 0.8 + state.releaseReady * 1.2 })
  if (ship.trail.length > 200) ship.trail.shift()
  for (const p of ship.trail) p.life -= dt * 0.62
  ship.trail = ship.trail.filter((p) => p.life > 0)

  ship.glowTrail.push({ x: ship.x, y: ship.y, life: 1, size: 18 + state.combo * 4 + state.releaseReady * 12 })
  if (ship.glowTrail.length > 54) ship.glowTrail.shift()
  for (const p of ship.glowTrail) p.life -= dt * 1.35
  ship.glowTrail = ship.glowTrail.filter((p) => p.life > 0)

  updateDust(dt)
  updateRewards(dt)
  updateGates(dt, phase, { thrusting, turn })
  updateDebris(dt, phase)
  updatePulses(dt)

  state.score += dt * 8.5 * state.combo * (0.7 + state.cadenceIntegrity * 0.3)

  if (state.runTime > 101 && state.hull > 0) {
    state.score += 850 * Math.max(1, state.combo) * (0.7 + state.releaseReady)
    state.rewards.push({ x: state.width * 0.52, y: state.height * 0.34, text: 'RUN RESOLVED', life: 2.4, hue: 46, big: true })
    pulseTone(659.25, 0.9, 'triangle', 0.1)
    resetRun(false)
    state.started = true
    setStatus('You held the tack through the dark. The release remembers you. One more run.', 'Release')
  }

  if (state.hull <= 0) {
    resetRun(false)
    state.started = true
    setStatus('The clipper scatters into silver silence. Press R and try again.', 'Broken cadence')
  }

  updateStatusPrompts(phase)
  syncHud()
  audioUpdate()
}

function updateDust(dt) {
  for (const field of [state.dustBack, state.dustFront]) {
    for (const mote of field) {
      mote.x -= (mote.vx + state.ship.vx * 10 * (field === state.dustFront ? 1.5 : 0.55)) * dt
      mote.y += mote.vy * dt + Math.sin(state.t * 0.4 + mote.x * 0.01) * dt * 0.8
      if (mote.x < -30) {
        mote.x = state.width + 30 + Math.random() * 120
        mote.y = Math.random() * state.height
      }
      if (mote.y < -30) mote.y = state.height + 30
      if (mote.y > state.height + 30) mote.y = -30
    }
  }
}

function updateRewards(dt) {
  for (const reward of state.rewards) {
    reward.y -= reward.big ? 10 * dt : 20 * dt
    reward.life -= dt
  }
  state.rewards = state.rewards.filter((r) => r.life > 0)
}

function updatePulses(dt) {
  for (const pulse of state.pulses) pulse.life -= dt * 1.25
  state.pulses = state.pulses.filter((p) => p.life > 0)
}

function updateGates(dt, phase, inputState) {
  const scroll = phase.name === 'Moonlit approach' ? 100 : phase.name === 'Choral wake' ? 118 : phase.name === 'Cathedral rings' ? 128 : phase.name === 'Midnight tack' ? 140 : 148

  for (const gate of state.gates) {
    gate.x -= scroll * dt
    gate.y += Math.sin(state.t * 1.4 + gate.bob) * dt * (gate.style === 'branchGhost' ? 3 : 7)
    gate.tilt += gate.spin * dt * 0.1
    gate.pulse += dt * (1.8 + state.combo * 0.15)
    const dist = Math.hypot(state.ship.x - gate.x, state.ship.y - gate.y)
    const forgiving = state.runTime < 12 ? 1.02 : gate.style === 'branchGhost' ? 0.9 : 1

    if (gate.style === 'silence') {
      const inSilence = Math.abs(state.ship.x - gate.x) < gate.r * 0.9 && Math.abs(state.ship.y - gate.y) < gate.r * 0.7
      if (inSilence) {
        const calmInput = !inputState.thrusting && Math.abs(inputState.turn) < 1
        state.silenceMeter = clamp(state.silenceMeter + dt * (calmInput ? 0.95 : -1.2), 0, 1)
        if (!calmInput && state.runTime > 30) {
          state.silencePenaltyFlash = 1
          state.cadenceIntegrity = Math.max(0.3, state.cadenceIntegrity - dt * 0.08)
        }
      }
    }

    if (!gate.passed && dist < gate.r * 0.86 * forgiving) {
      gate.passed = true

      if (gate.branchGhost) {
        state.routeBias = gate.routeTag
        state.routeBiasTimer = 10
        state.corridorLean = gate.routeTag === 'port' ? -0.032 : 0.032
        state.rewards.push({ x: gate.x, y: gate.y - 30, text: gate.routeTag === 'port' ? 'PORT VOICE' : 'STARBOARD VOICE', life: 1.1, hue: gate.routeTag === 'port' ? 196 : 34 })
        pulseTone(gate.routeTag === 'port' ? 220 : 329.63, 0.18, 'triangle', 0.05)
        continue
      }

      const isTutorial = gate.style === 'tutorial'
      if (!isTutorial) state.gateStreak += 1
      state.bestStreak = Math.max(state.bestStreak, state.gateStreak)
      const precision = clamp(1 - dist / Math.max(gate.r * forgiving, 1), 0.18, 1)
      const routeBonus = state.routeBias === 'starboard' && (gate.style === 'accent' || gate.style === 'crescendo') ? 1.24 : state.routeBias === 'port' && gate.style === 'sustain' ? 1.18 : 1
      const silenceBonus = gate.style === 'silence' ? 1 + state.silenceMeter * 0.45 : 1
      const reward = (isTutorial ? 28 + precision * 22 : 92 + precision * 120 + (gate.style === 'sustain' ? 54 : 0) + (gate.style === 'crescendo' ? 88 : 0)) * routeBonus * silenceBonus
      state.combo = isTutorial ? Math.max(1, state.combo) : Math.min(5.6, 1 + state.gateStreak * 0.31 + (gate.style === 'accent' || gate.style === 'crescendo' ? 0.22 : 0) + state.releaseReady * 0.25)
      state.score += reward * Math.max(1, state.combo)
      state.heroGlow = Math.min(1, state.heroGlow + (isTutorial ? 0.14 : 0.24) + (gate.style === 'crescendo' ? 0.18 : 0))
      state.phraseProgress += isTutorial ? 0.12 : gate.style === 'sustain' ? 0.38 : gate.style === 'silence' ? 0.3 + state.silenceMeter * 0.2 : 1 / Math.max(gate.sequenceLength, 3)
      state.lastGateAt = state.runTime
      state.worldPulse = Math.min(1, state.worldPulse + 0.26)
      state.cadenceIntegrity = Math.min(1, state.cadenceIntegrity + 0.045 + precision * 0.03)

      if (!state.earlyAgencyConfirmed && state.runTime < 12 && gate.style !== 'tutorial' && precision > 0.45) {
        state.earlyAgencyConfirmed = true
        state.rewards.push({ x: gate.x + 28, y: gate.y - 58, text: 'OPENING CLAIMED', life: 1.5, hue: 44, big: true })
        setStatus('Yes. That first bloom was yours, not the game’s.', 'Moonlit approach')
      }

      if (gate.routeTag === 'port' || gate.routeTag === 'starboard') {
        state.routeBias = gate.routeTag
        state.routeBiasTimer = 8
      }

      if (gate.releaseGate) {
        resolveClimax(gate)
      } else if (state.phraseProgress >= 1) {
        resolvePhrase(gate)
      } else {
        setStatus(gatePraise(state.gateStreak, gate.style), phase.name)
      }

      state.rewards.push({ x: gate.x, y: gate.y - gate.r - 12, text: gateRewardText(gate, reward), life: 1.2, hue: gate.hue })
      const freq = gate.style === 'crescendo' ? 392 : gate.style === 'accent' ? 329.63 : gate.style === 'sustain' ? 246.94 : gate.style === 'silence' ? 220 : 277.18
      pulseTone(freq * (state.routeBias === 'starboard' ? 1.122 : 1), gate.style === 'sustain' ? 0.34 : 0.16, gate.style === 'silence' ? 'sine' : 'triangle', gate.style === 'crescendo' ? 0.08 : 0.05)
    } else if (!gate.passed && gate.x < state.ship.x - gate.r) {
      gate.passed = true
      if (!gate.branchGhost) {
        state.gateStreak = 0
        state.combo = Math.max(1, state.combo - 0.42)
        state.phraseProgress = Math.max(0, state.phraseProgress - 0.34)
        state.cadenceIntegrity = Math.max(0.28, state.cadenceIntegrity - 0.08)
        if (state.runTime > 10) damage(phase.name === 'Moonlit approach' ? 4 : 8, 'You missed the phrase. Recover on the next figure.')
      }
    }
  }

  while (state.gates.length && state.gates[0].x < -220) state.gates.shift()
  while (countLiveCoreGates() < 7) {
    const lastX = state.gates.length ? Math.max(...state.gates.map((g) => g.x)) : state.width * 0.56
    const pattern = buildPattern(phase, state.phraseIndex++, lastX + 24)
    state.gates.push(...pattern)
  }
}

function countLiveCoreGates() {
  return state.gates.filter((g) => !g.branchGhost && g.x > state.ship.x - 150).length
}

function resolvePhrase(gate) {
  state.phraseProgress = 0
  state.score += 260 * state.combo
  state.heroGlow = Math.min(1, state.heroGlow + 0.36)
  state.releaseReady = clamp(state.releaseReady + (gate.style === 'crescendo' ? 0.12 : 0.08), 0, 1)
  state.rewards.push({ x: gate.x + 36, y: gate.y - 54, text: 'PHRASE HELD', life: 1.45, hue: 44, big: true })
  pulseTone(state.routeBias === 'starboard' ? 440 : 349.23, 0.36, 'triangle', 0.08)
  setStatus(
    phaseForTime(state.runTime).name === 'Midnight tack'
      ? 'The route resolves in gold. Carry that integrity into the final climb.'
      : 'Phrase resolved. The corridor brightens and the sky listens harder.',
    phaseForTime(state.runTime).name,
  )
}

function resolveClimax(gate) {
  state.climaxResolved = true
  state.phraseProgress = 1
  state.releaseReady = 1
  state.heroGlow = 1
  state.worldPulse = 1
  state.climaxFlash = 1
  state.score += 1400 * Math.max(1.3, state.combo)
  state.rewards.push({ x: gate.x, y: gate.y - 70, text: 'SKY RELEASED', life: 2, hue: 46, big: true })
  setStatus('Everything answers back at once. Hold steady and let it widen.', 'Release')
  ;[523.25, 659.25, 783.99].forEach((freq, i) => {
    setTimeout(() => pulseTone(freq, 0.9, 'triangle', 0.08), i * 110)
  })
}

function updateDebris(dt, phase) {
  const scroll = phase.name === 'Midnight tack' ? 124 : 88 + state.score * 0.006
  for (const debris of state.debris) {
    debris.x -= scroll * dt * debris.depth
    debris.angle += debris.spin * dt
    debris.y += Math.sin(state.t * 0.8 + debris.x * 0.01) * dt * (debris.family === 2 ? 7 : 4)

    if (debris.x < -180) {
      debris.x = state.width + 260 + Math.random() * 260
      const low = phase.name === 'Moonlit approach' ? 0.3 : 0.18
      const high = phase.name === 'Cathedral rings' ? 0.76 : 0.7
      debris.y = laneY(low + Math.random() * (high - low))
    }

    const dx = Math.abs(state.ship.x - debris.x)
    const dy = Math.abs(state.ship.y - debris.y)
    const earlyMercy = state.runTime < 11
    if (dx < debris.w * 0.56 + 22 && dy < debris.h * 0.82 + 20) {
      debris.x += earlyMercy ? 140 : 84
      debris.y += (Math.random() - 0.5) * 40
      if (!earlyMercy) damage(phase.name === 'Moonlit approach' ? 8 : 13, 'Wreckage off the starboard bow!')
    }
  }
}

function updateStatusPrompts(phase) {
  if (!state.started && state.tutorialTimer > 0.8) {
    setStatus('Click, tap, or press thrust to begin. The opening frame is meant to look like a poster.', 'Moonlit approach')
    return
  }

  if (state.runTime < 6 && !state.earlyAgencyConfirmed) {
    setStatus('Aim just below center, then feather up into the first halo.', 'Moonlit approach')
  } else if (state.runTime < 12 && state.gateStreak >= 1 && state.gateStreak < 3) {
    setStatus('Good. One more small correction and the wake will answer back.', 'Moonlit approach')
  } else if (phase.name === 'Choral wake' && state.currentPattern === 'split') {
    setStatus('Forked phrase ahead. Port voice is calmer; starboard voice pays louder.', phase.name)
  } else if (phase.name === 'Cathedral rings' && state.currentPattern === 'sustain') {
    setStatus('Long cyan arc ahead. Hold the line and do less, not more.', phase.name)
  } else if (phase.name === 'Cathedral rings' && state.currentPattern === 'silence') {
    setStatus('White silence windows ahead. Glide through them without fussing.', phase.name)
  } else if (phase.name === 'Midnight tack' && state.gateStreak >= 6) {
    setStatus('Now commit. The tack blooms when you stop fidgeting.', phase.name)
  } else if (phase.name === 'Release' && !state.climaxResolved) {
    setStatus('Final line ahead. Carry enough integrity and the sky will finally open.', phase.name)
  }
}

function damage(amount, message) {
  state.hull = Math.max(0, state.hull - amount)
  state.combo = Math.max(1, state.combo - 0.34)
  state.gateStreak = 0
  state.impactFlash = 1
  state.phraseProgress = Math.max(0, state.phraseProgress - 0.25)
  state.cadenceIntegrity = Math.max(0.28, state.cadenceIntegrity - 0.1)
  state.releaseReady = Math.max(0, state.releaseReady - 0.08)
  pulseTone(98, 0.22, 'sawtooth', 0.05)
  setStatus(message, 'Broken cadence')
}

function chapterMessage(name) {
  if (name === 'Choral wake') return 'The easy opening is over. Start choosing your route.'
  if (name === 'Cathedral rings') return 'Ringlight ahead. Sustains and silence windows now.'
  if (name === 'Midnight tack') return 'Final climb. This is where the run earns its release.'
  if (name === 'Release') return 'One last impossible line. If the phrase holds, everything resolves.'
  return 'Moonlit approach.'
}

function gatePraise(streak, style) {
  if (style === 'sustain') return 'Held beautifully. The line stays warm under your keel.'
  if (style === 'silence') return 'Restraint rewarded. The corridor goes glassy and clear.'
  if (style === 'crescendo') return 'Accent struck. The orbit answers in brass.'
  if (style === 'tutorial') return 'That was the handoff. Now claim the next one yourself.'
  if (streak < 2) return 'Clean entry. The lantern catches the rhythm.'
  if (streak < 4) return 'Beautiful line. The wake is starting to sing.'
  if (streak < 6) return 'Now it feels like conducting. Hold the phrase together.'
  if (streak < 9) return 'Crescendo. The orbit blooms behind you.'
  return 'Exultation. You are writing sheet music across the sky.'
}

function gateRewardText(gate, reward) {
  if (gate.style === 'sustain') return `SUSTAIN +${Math.round(reward)}`
  if (gate.style === 'silence') return `SILENCE +${Math.round(reward)}`
  if (gate.style === 'crescendo' || gate.style === 'accent') return `ACCENT +${Math.round(reward)}`
  if (gate.style === 'tutorial') return `CLAIM +${Math.round(reward)}`
  return `+${Math.round(reward)}`
}

function render() {
  ctx.clearRect(0, 0, state.width, state.height)
  ctx.save()
  ctx.translate(-state.camera.driftX, -state.camera.driftY)
  ctx.scale(state.camera.zoom, state.camera.zoom)
  drawBackdrop()
  drawPlanet()
  drawRings()
  drawClouds(state.cloudsFar, 0.35)
  drawDust(state.dustBack, false)
  drawLaneGlow()
  drawCathedralCorridor()
  drawDebris(true)
  drawGatePaths()
  drawGates()
  drawTrail()
  drawRewardBands()
  drawShipFocusMask()
  drawShip()
  drawDebris(false)
  drawClouds(state.cloudsNear, 0.75)
  drawDust(state.dustFront, true)
  ctx.restore()
  drawOverlays()
}

function drawBackdrop() {
  const route = ROUTE_TINTS[state.routeBias]
  const g = ctx.createLinearGradient(0, 0, 0, state.height)
  g.addColorStop(0, '#03040b')
  g.addColorStop(0.22, '#080c1c')
  g.addColorStop(0.58, route.name === 'Starboard voice' ? '#1a0d1f' : '#100f24')
  g.addColorStop(1, '#07050e')
  ctx.fillStyle = g
  ctx.fillRect(-80, -80, state.width + 160, state.height + 160)

  const lane = ctx.createLinearGradient(0, state.height * 0.16, state.width, state.height * 0.68)
  lane.addColorStop(0, 'rgba(255, 124, 92, 0.012)')
  lane.addColorStop(0.3, `hsla(${route.hue} 70% 64% / ${0.035 + state.aura * 0.035})`)
  lane.addColorStop(0.56, `rgba(103, 232, 249, ${0.035 + state.aura * 0.04 + state.releaseReady * 0.06})`)
  lane.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = lane
  ctx.fillRect(-100, -20, state.width + 200, state.height + 80)

  for (const star of state.stars) {
    const x = star.x - state.camera.driftX * star.depth * 0.12
    const y = star.y - state.camera.driftY * star.depth * 0.12
    const a = star.a + Math.sin(state.t * star.tw + star.x * 0.01) * 0.13 + state.releaseReady * 0.12
    ctx.fillStyle = `rgba(232,241,255,${a})`
    ctx.beginPath()
    ctx.arc(x, y, star.r + state.releaseReady * 0.3, 0, TAU)
    ctx.fill()
  }
}

function drawPlanet() {
  const px = state.width * 0.79 - state.camera.driftX * 0.035
  const py = state.height * 0.75 - state.camera.driftY * 0.03
  const r = Math.min(state.width, state.height) * 0.39

  const grad = ctx.createRadialGradient(px - r * 0.4, py - r * 0.5, r * 0.08, px, py, r)
  grad.addColorStop(0, '#d8d1ff')
  grad.addColorStop(0.18, '#8f82cf')
  grad.addColorStop(0.45, '#534277')
  grad.addColorStop(0.75, '#231736')
  grad.addColorStop(1, '#0d0a16')
  ctx.globalAlpha = 0.82 + state.releaseReady * 0.1
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.arc(px, py, r, 0, TAU)
  ctx.fill()
  ctx.globalAlpha = 1

  ctx.save()
  ctx.beginPath()
  ctx.arc(px, py, r, 0, TAU)
  ctx.clip()

  for (let i = 0; i < 16; i++) {
    ctx.strokeStyle = `hsla(${252 + i * 2} 30% ${20 + i * 2}% / ${0.05 + i * 0.007})`
    ctx.lineWidth = 12 + i * 4
    ctx.beginPath()
    ctx.arc(px + Math.sin(i * 0.9) * 70, py + i * 20 - 210, r * (0.68 + i * 0.02), Math.PI * 0.93, Math.PI * 1.92)
    ctx.stroke()
  }

  ctx.restore()

  const rim = ctx.createRadialGradient(px - r * 0.76, py - r * 0.75, 0, px - r * 0.3, py - r * 0.36, r * 1.3)
  rim.addColorStop(0, 'rgba(255,231,176,0.76)')
  rim.addColorStop(0.1, 'rgba(255,196,112,0.28)')
  rim.addColorStop(0.35, 'rgba(255,255,255,0.04)')
  rim.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = rim
  ctx.beginPath()
  ctx.arc(px, py, r * 1.08, Math.PI * 0.9, Math.PI * 1.57)
  ctx.lineTo(px, py)
  ctx.closePath()
  ctx.fill()
}

function drawRings() {
  ctx.save()
  ctx.translate(state.width * 0.73 - state.camera.driftX * 0.05, state.height * 0.75 - state.camera.driftY * 0.02)
  ctx.rotate(-0.18)
  for (let i = 0; i < 5; i++) {
    ctx.beginPath()
    ctx.ellipse(0, 0, 210 + i * 46 + state.releaseReady * 18, 42 + i * 8, 0, Math.PI * 1.02, Math.PI * 1.9)
    ctx.strokeStyle = `rgba(190, 218, 255, ${0.05 - i * 0.007 + state.releaseReady * 0.01})`
    ctx.lineWidth = 10 - i * 1.1
    ctx.stroke()
  }
  ctx.restore()
}

function drawClouds(clouds, driftScale) {
  for (const cloud of clouds) {
    const x = cloud.x - state.t * cloud.drift + state.camera.driftX * driftScale * -0.05
    const y = cloud.y + Math.sin(state.t * 0.25 + cloud.wobble) * 18 - state.camera.driftY * driftScale * 0.04
    const grad = ctx.createRadialGradient(x, y, 0, x, y, cloud.rx)
    grad.addColorStop(0, `hsla(${cloud.hue} 72% 64% / ${cloud.alpha + state.releaseReady * 0.015})`)
    grad.addColorStop(0.45, `hsla(${cloud.hue - 18} 54% 42% / ${(cloud.alpha * 0.8) + state.aura * 0.01})`)
    grad.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.ellipse(x, y, cloud.rx, cloud.ry, -0.22, 0, TAU)
    ctx.fill()
  }
}

function drawDust(field, front) {
  for (const mote of field) {
    ctx.fillStyle = `rgba(${front ? '240,236,220' : '204,225,255'},${mote.alpha + state.releaseReady * 0.04})`
    ctx.beginPath()
    ctx.ellipse(mote.x, mote.y, mote.size * (front ? 1.6 : 1), mote.size, 0, 0, TAU)
    ctx.fill()
  }
}

function drawLaneGlow() {
  const x = state.ship.x - 20
  const y = state.ship.y
  const grad = ctx.createRadialGradient(x, y, 10, x, y, 290)
  grad.addColorStop(0, `rgba(214, 230, 255, ${0.18 + state.aura * 0.09 + state.releaseReady * 0.1})`)
  grad.addColorStop(0.22, `rgba(111, 146, 216, ${0.08 + state.worldPulse * 0.08})`)
  grad.addColorStop(0.5, 'rgba(8, 14, 32, 0.04)')
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(x - 260, y - 220, 660, 440)
}

function drawCathedralCorridor() {
  const routeHue = ROUTE_TINTS[state.routeBias].hue
  const left = state.width * 0.24
  const right = state.width * 0.78
  const midY = laneY(0.5 + state.corridorLean * 1.8)
  ctx.save()
  ctx.strokeStyle = `hsla(${routeHue} 70% 72% / ${0.08 + state.releaseReady * 0.08})`
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(left, midY - 120)
  ctx.lineTo(right, midY - 150)
  ctx.moveTo(left + 30, midY + 120)
  ctx.lineTo(right, midY + 140)
  ctx.stroke()

  for (let i = 0; i < 5; i++) {
    const x = left + i * 150 + (state.t * 36 % 150)
    const archH = 130 + i * 10
    ctx.strokeStyle = `rgba(180, 210, 255, ${0.03 + i * 0.008 + state.worldPulse * 0.02})`
    ctx.lineWidth = 1.2 + i * 0.22
    ctx.beginPath()
    ctx.moveTo(x, midY - archH)
    ctx.lineTo(x + 38, midY - archH - 22)
    ctx.lineTo(x + 76, midY - archH)
    ctx.moveTo(x + 6, midY + archH)
    ctx.lineTo(x + 40, midY + archH + 18)
    ctx.lineTo(x + 74, midY + archH)
    ctx.stroke()
  }
  ctx.restore()
}

function drawGatePaths() {
  const visible = state.gates.filter((g) => !g.branchGhost && g.x > state.ship.x - 40 && g.x < state.width + 220).slice(0, 6)
  if (visible.length < 2) return
  ctx.save()
  ctx.lineCap = 'round'
  for (let i = 1; i < visible.length; i++) {
    const a = visible[i - 1]
    const b = visible[i]
    const color = b.style === 'accent' || b.style === 'crescendo'
      ? '255,198,110'
      : b.style === 'silence'
        ? '245,245,255'
        : b.routeTag === 'starboard'
          ? '255,174,110'
          : '116,234,250'
    const path = ctx.createLinearGradient(a.x, a.y, b.x, b.y)
    path.addColorStop(0, 'rgba(255,255,255,0)')
    path.addColorStop(0.45, `rgba(${color},${0.08 + state.aura * 0.06 + state.releaseReady * 0.08})`)
    path.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.strokeStyle = path
    ctx.lineWidth = b.style === 'sustain' ? 20 : b.style === 'silence' ? 11 : 8
    ctx.beginPath()
    ctx.moveTo(a.x, a.y)
    ctx.bezierCurveTo((a.x + b.x) * 0.5, a.y, (a.x + b.x) * 0.5, b.y, b.x, b.y)
    ctx.stroke()
  }
  ctx.restore()
}

function drawGates() {
  for (const gate of state.gates) {
    const glow = ctx.createRadialGradient(gate.x, gate.y, gate.r * 0.25, gate.x, gate.y, gate.r * 1.9)
    const pulseBoost = (Math.sin(gate.pulse) * 0.5 + 0.5) * 0.12
    glow.addColorStop(0, gate.passed ? 'rgba(255,255,255,0.03)' : `hsla(${gate.hue} 100% 74% / ${0.12 + pulseBoost + state.releaseReady * 0.08})`)
    glow.addColorStop(0.56, gate.passed ? 'rgba(255,255,255,0.02)' : `rgba(144, 135, 214, ${0.08 + pulseBoost})`)
    glow.addColorStop(1, 'rgba(103, 232, 249, 0)')
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(gate.x, gate.y, gate.r * 1.9, 0, TAU)
    ctx.fill()

    ctx.save()
    ctx.translate(gate.x, gate.y)
    ctx.rotate(gate.tilt)
    ctx.lineCap = 'round'
    ctx.strokeStyle = gate.passed ? 'rgba(255,255,255,0.05)' : `hsla(${gate.hue} 96% 72% / ${gate.branchGhost ? 0.42 : 0.86})`
    ctx.lineWidth = gate.thickness
    ctx.beginPath()

    if (gate.style === 'branchGhost') {
      ctx.arc(0, 0, gate.r, Math.PI * 0.18, Math.PI * 0.82)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(0, 0, gate.r, Math.PI * 1.16, Math.PI * 1.78)
      ctx.stroke()
    } else if (gate.style === 'split') {
      ctx.arc(0, 0, gate.r, Math.PI * 0.12, Math.PI * 0.82)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(0, 0, gate.r, Math.PI * 1.12, Math.PI * 1.82)
      ctx.stroke()
    } else if (gate.style === 'sustain') {
      ctx.arc(0, 0, gate.r, Math.PI * 0.06, Math.PI * 1.94)
      ctx.stroke()
      ctx.strokeStyle = 'rgba(200,245,255,0.24)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(0, 0, gate.r - 15, Math.PI * 0.1, Math.PI * 1.9)
      ctx.stroke()
    } else if (gate.style === 'silence') {
      ctx.setLineDash([4, 8])
      ctx.arc(0, 0, gate.r, Math.PI * 0.16, Math.PI * 1.84)
      ctx.stroke()
      ctx.setLineDash([])
    } else {
      ctx.arc(0, 0, gate.r, Math.PI * 0.15, Math.PI * 1.85)
      ctx.stroke()
    }

    ctx.strokeStyle = gate.passed ? 'rgba(255,255,255,0.03)' : `rgba(${gate.style === 'accent' || gate.style === 'crescendo' ? '255, 208, 125' : gate.style === 'silence' ? '250,250,255' : '160, 240, 255'}, ${0.14 + pulseBoost})`
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(0, 0, gate.r + 13, 0, TAU)
    ctx.stroke()

    if (!gate.passed && (gate.style === 'crescendo' || gate.style === 'accent')) {
      ctx.strokeStyle = 'rgba(255, 200, 110, 0.4)'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(0, 0, gate.r - 12, Math.PI * 0.24, Math.PI * 1.76)
      ctx.stroke()
    }
    ctx.restore()
  }
}

function drawDebris(backLayer) {
  for (const debris of state.debris) {
    const isBack = debris.depth < 1.1
    if (isBack !== backLayer) continue
    ctx.save()
    ctx.translate(debris.x, debris.y)
    ctx.rotate(debris.angle)
    ctx.globalAlpha = backLayer ? 0.42 : 0.9

    const grad = ctx.createLinearGradient(-debris.w * 0.6, 0, debris.w * 0.6, 0)
    grad.addColorStop(0, 'rgba(7, 9, 18, 1)')
    grad.addColorStop(1, 'rgba(20, 23, 34, 1)')
    ctx.fillStyle = grad
    ctx.beginPath()
    if (debris.family === 0) {
      ctx.moveTo(-debris.w * 0.62, -debris.h * 0.2)
      ctx.lineTo(debris.w * 0.48, -debris.h * 0.64)
      ctx.lineTo(debris.w * 0.64, 0)
      ctx.lineTo(debris.w * 0.18, debris.h * 0.54)
      ctx.lineTo(-debris.w * 0.54, debris.h * 0.32)
    } else if (debris.family === 1) {
      ctx.moveTo(-debris.w * 0.45, -debris.h * 0.8)
      ctx.lineTo(debris.w * 0.2, -debris.h * 0.26)
      ctx.lineTo(debris.w * 0.48, debris.h * 0.1)
      ctx.lineTo(-debris.w * 0.1, debris.h * 0.78)
      ctx.lineTo(-debris.w * 0.52, debris.h * 0.16)
    } else {
      ctx.rect(-debris.w * 0.16, -debris.h * 0.56, debris.w * 0.32, debris.h * 1.12)
    }
    ctx.closePath()
    ctx.fill()

    ctx.strokeStyle = 'rgba(180, 200, 255, 0.06)'
    ctx.lineWidth = 1.1
    ctx.stroke()
    ctx.restore()
  }
}

function drawTrail() {
  ctx.save()
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (let i = 1; i < state.ship.trail.length; i++) {
    const prev = state.ship.trail[i - 1]
    const curr = state.ship.trail[i]
    const alpha = curr.life * (0.26 + state.aura * 0.34 + state.releaseReady * 0.18)
    ctx.strokeStyle = `hsla(${curr.hue} 100% 72% / ${alpha})`
    ctx.lineWidth = curr.width * (1 + curr.life * 5.2)
    ctx.beginPath()
    ctx.moveTo(prev.x, prev.y)
    const mx = (prev.x + curr.x) * 0.5
    const my = (prev.y + curr.y) * 0.5 + Math.sin(i * 0.6 + state.t * 2.6) * (state.aura * 10 + state.releaseReady * 16)
    ctx.quadraticCurveTo(mx, my, curr.x, curr.y)
    ctx.stroke()
  }

  ctx.globalCompositeOperation = 'lighter'
  for (const p of state.ship.glowTrail) {
    const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size)
    glow.addColorStop(0, `rgba(255, 215, 145, ${p.life * 0.14})`)
    glow.addColorStop(0.45, `rgba(103, 232, 249, ${p.life * 0.09 * (state.aura + state.releaseReady)})`)
    glow.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(p.x, p.y, p.size, 0, TAU)
    ctx.fill()
  }
  ctx.restore()
}

function drawRewardBands() {
  if (state.aura <= 0.02 && state.releaseReady <= 0.02) return
  ctx.save()
  ctx.globalCompositeOperation = 'screen'
  for (let i = 0; i < 3; i++) {
    const y = state.ship.y + (i - 1) * 26 + Math.sin(state.t * 1.8 + i) * 12
    const band = ctx.createLinearGradient(state.ship.x - 240, y, state.ship.x + 620, y)
    band.addColorStop(0, 'rgba(255,255,255,0)')
    band.addColorStop(0.35, `rgba(${i === 1 ? '255, 205, 128' : '111, 231, 247'}, ${0.05 + state.aura * 0.12 + state.releaseReady * 0.12})`)
    band.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.strokeStyle = band
    ctx.lineWidth = 14 - i * 2
    ctx.beginPath()
    ctx.moveTo(state.ship.x - 40, y)
    ctx.bezierCurveTo(state.ship.x + 100, y - 18, state.ship.x + 240, y + 24, state.ship.x + 620, y - 8)
    ctx.stroke()
  }
  ctx.restore()
}

function drawShipFocusMask() {
  const grad = ctx.createRadialGradient(state.ship.x, state.ship.y, 12, state.ship.x, state.ship.y, 210)
  grad.addColorStop(0, 'rgba(255,255,255,0)')
  grad.addColorStop(1, 'rgba(3,4,12,0.2)')
  ctx.fillStyle = grad
  ctx.fillRect(state.ship.x - 220, state.ship.y - 190, 450, 380)
}

function drawShip() {
  const ship = state.ship
  ctx.save()
  ctx.translate(ship.x, ship.y)
  ctx.rotate(ship.angle + ship.roll * 0.28)
  ctx.scale(1.32 + state.releaseReady * 0.08, 1.32 + state.releaseReady * 0.08)

  const wakeGlow = ctx.createRadialGradient(-22, 0, 0, -22, 0, 102)
  wakeGlow.addColorStop(0, `rgba(255, 126, 106, ${0.14 + state.heroGlow * 0.16})`)
  wakeGlow.addColorStop(0.42, `rgba(103, 232, 249, ${state.aura * 0.14 + state.releaseReady * 0.08})`)
  wakeGlow.addColorStop(1, 'rgba(255,126,106,0)')
  ctx.fillStyle = wakeGlow
  ctx.beginPath()
  ctx.arc(-18, 0, 104, 0, TAU)
  ctx.fill()

  ctx.strokeStyle = 'rgba(235, 243, 255, 0.28)'
  ctx.lineWidth = 1.7
  ctx.fillStyle = '#090d1a'
  ctx.beginPath()
  ctx.moveTo(40, 0)
  ctx.lineTo(14, -10)
  ctx.lineTo(-18, -20)
  ctx.lineTo(-38, -12)
  ctx.lineTo(-48, -2)
  ctx.lineTo(-46, 7)
  ctx.lineTo(-34, 14)
  ctx.lineTo(-16, 19)
  ctx.lineTo(12, 10)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = '#152542'
  ctx.beginPath()
  ctx.moveTo(-8, -4)
  ctx.lineTo(0, -52)
  ctx.lineTo(14, -2)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = '#0e1730'
  ctx.beginPath()
  ctx.moveTo(-2, 2)
  ctx.lineTo(6, 36)
  ctx.lineTo(18, 3)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()

  ctx.strokeStyle = 'rgba(240, 245, 255, 0.2)'
  ctx.beginPath()
  ctx.moveTo(-14, 0)
  ctx.lineTo(30, 0)
  ctx.stroke()

  ctx.fillStyle = 'rgba(255, 245, 230, 0.8)'
  ctx.beginPath()
  ctx.arc(14, -1, 3, 0, TAU)
  ctx.fill()

  const lantern = ctx.createRadialGradient(12, 16, 0, 12, 16, 26 + state.heroGlow * 12 + state.releaseReady * 10)
  lantern.addColorStop(0, 'rgba(255, 244, 198, 1)')
  lantern.addColorStop(0.28, 'rgba(255, 200, 87, 0.98)')
  lantern.addColorStop(0.6, `rgba(255, 126, 106, ${0.28 + state.heroGlow * 0.22 + state.releaseReady * 0.12})`)
  lantern.addColorStop(1, 'rgba(255, 200, 87, 0)')
  ctx.fillStyle = lantern
  ctx.beginPath()
  ctx.arc(12, 16, 26 + state.heroGlow * 12 + state.releaseReady * 10, 0, TAU)
  ctx.fill()

  if (keys.has('KeyW')) {
    ctx.fillStyle = 'rgba(255, 127, 106, 0.9)'
    ctx.beginPath()
    ctx.moveTo(-50, 0)
    ctx.lineTo(-80 - Math.random() * 16, -7)
    ctx.lineTo(-59 - Math.random() * 8, 0)
    ctx.lineTo(-80 - Math.random() * 16, 7)
    ctx.closePath()
    ctx.fill()
  }

  if (state.pulse > 0) {
    ctx.strokeStyle = `rgba(213, 236, 255, ${state.pulse * 0.68})`
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(0, 0, 30 + state.pulse * 95, 0, TAU)
    ctx.stroke()
  }

  ctx.restore()
}

function drawOverlays() {
  for (const reward of state.rewards) {
    ctx.fillStyle = `hsla(${reward.hue} 100% 78% / ${reward.life})`
    ctx.font = reward.big ? '700 24px Georgia, serif' : '600 15px Georgia, serif'
    ctx.textAlign = 'center'
    ctx.fillText(reward.text, reward.x, reward.y)
  }

  for (const pulse of state.pulses) {
    ctx.strokeStyle = `rgba(214, 241, 255, ${pulse.life * 0.24})`
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(pulse.x, pulse.y, 30 + (1 - pulse.life) * 160, 0, TAU)
    ctx.stroke()
  }

  const topGlow = ctx.createLinearGradient(0, 0, 0, state.height * 0.22)
  topGlow.addColorStop(0, 'rgba(3,4,12,0.5)')
  topGlow.addColorStop(1, 'rgba(3,4,12,0)')
  ctx.fillStyle = topGlow
  ctx.fillRect(0, 0, state.width, state.height * 0.24)

  const vignette = ctx.createRadialGradient(state.width * 0.42, state.height * 0.48, state.width * 0.14, state.width * 0.48, state.height * 0.46, state.width * 0.72)
  vignette.addColorStop(0, 'rgba(0,0,0,0)')
  vignette.addColorStop(1, `rgba(0,0,0,${0.52 - state.releaseReady * 0.14})`)
  ctx.fillStyle = vignette
  ctx.fillRect(0, 0, state.width, state.height)

  if (state.chapterTransition > 0) {
    ctx.fillStyle = `rgba(255, 214, 138, ${state.chapterTransition * 0.07})`
    ctx.fillRect(0, 0, state.width, state.height)
  }

  if (state.impactFlash > 0) {
    ctx.fillStyle = `rgba(255, 120, 98, ${state.impactFlash * 0.1})`
    ctx.fillRect(0, 0, state.width, state.height)
  }

  if (state.silencePenaltyFlash > 0) {
    ctx.fillStyle = `rgba(220, 240, 255, ${state.silencePenaltyFlash * 0.05})`
    ctx.fillRect(0, 0, state.width, state.height)
  }

  if (state.climaxFlash > 0) {
    ctx.fillStyle = `rgba(255, 244, 198, ${state.climaxFlash * 0.16})`
    ctx.fillRect(0, 0, state.width, state.height)

    ctx.save()
    ctx.strokeStyle = `rgba(255, 236, 176, ${state.climaxFlash * 0.24})`
    ctx.lineWidth = 2
    for (let i = 0; i < 5; i++) {
      const y = state.height * (0.3 + i * 0.08)
      ctx.beginPath()
      ctx.moveTo(state.width * 0.22, y)
      ctx.bezierCurveTo(state.width * 0.42, y - 12, state.width * 0.62, y + 12, state.width * 0.82, y)
      ctx.stroke()
    }
    ctx.restore()
  }
}

window.__starboardDebug.step = (dt = 1 / 60) => {
  update(dt)
  render()
}

let last = performance.now()
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000)
  last = now
  update(dt)
  render()
  requestAnimationFrame(frame)
}

resize()
requestAnimationFrame(frame)
