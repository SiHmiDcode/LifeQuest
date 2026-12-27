// Short, locally synthesized UI effects. Create the audio context inside a gesture
// so mobile browsers can play feedback after a save finishes asynchronously.
const effects = {
  tap: [620, 340, 0.09],
  welcome: [380, 1100, 0.44],
  hero: [285, 720, 0.23],
  companion: [890, 1680, 0.18],
  complete: [720, 1230, 0.27],
  surprise: [520, 1740, 0.34],
  victory: [150, 1280, 0.48],
  undo: [480, 215, 0.15],
  save: [410, 690, 0.12],
} as const

let context: AudioContext | undefined
let enabled = localStorage.getItem('sound') !== 'off'
let music = localStorage.getItem('music') !== 'off'
let track: AudioBuffer | undefined
let loading = false
let player: AudioBufferSourceNode | undefined
let startedAt = 0
let position = 0

export type Channel = 'music' | 'effects'

function readVolume(channel: Channel, fallback: number) {
  const saved = Number(localStorage.getItem(channel + 'Volume') ?? fallback)
  return Number.isInteger(saved) && saved >= 0 && saved <= 100 ? saved : fallback
}

// Keep the original mix at the default positions, with room to turn either up.
const levels = { music: readVolume('music', 40), effects: readVolume('effects', 70) }
let mixer: Record<Channel, GainNode> | undefined

function channelGain(channel: Channel) {
  return channel === 'music' ? levels.music * 0.008 : levels.effects / 70
}

export function getVolume(channel: Channel) {
  return levels[channel]
}

export function setVolume(channel: Channel, percent: number) {
  levels[channel] = percent
  localStorage.setItem(channel + 'Volume', String(percent))
  const output = mixer?.[channel]
  // Smooth changes on the playing track without restarting its loop.
  output?.gain.setTargetAtTime(channelGain(channel), output.context.currentTime, 0.012)
}

function createChannel(audio: AudioContext, channel: Channel) {
  const output = audio.createGain()
  output.gain.value = channelGain(channel)
  output.connect(audio.destination)
  return output
}

export function musicEnabled() {
  return music
}

// Fetch the whole precached asset once. A decoded buffer loops without gaps
// and needs no media range requests from the service worker while offline.
async function startMusic(audio: AudioContext) {
  if (loading || player || !music) return
  loading = true
  try {
    if (!track) {
      const response = await fetch('/assets/audio/camp.mp3')
      if (!response.ok) return
      track = await audio.decodeAudioData(await response.arrayBuffer())
    }
    if (!music || audio !== context || !mixer || document.hidden) return
    const source = audio.createBufferSource()
    source.buffer = track
    source.loop = true
    const gain = audio.createGain()
    startedAt = audio.currentTime
    gain.gain.setValueAtTime(0, startedAt)
    gain.gain.linearRampToValueAtTime(1, startedAt + 0.55)
    source.connect(gain).connect(mixer.music)
    source.start(startedAt, position)
    player = source
  } catch {
    // A future gesture can retry if audio was unavailable during startup.
  } finally {
    loading = false
  }
}

export function setMusic(next: boolean) {
  music = next
  localStorage.setItem('music', next ? 'on' : 'off')
  if (next) unlockSound()
  else if (player && track) {
    position = (position + player.context.currentTime - startedAt) % track.duration
    player.stop()
    player.disconnect()
    player = undefined
  }
}

export function watchAudioVisibility() {
  function update() {
    if (!context || context.state === 'closed') return
    if (document.hidden) void context.suspend().catch(() => {})
    else unlockSound()
  }
  document.addEventListener('visibilitychange', update)
  return () => document.removeEventListener('visibilitychange', update)
}

export function soundEnabled() {
  return enabled
}

export function unlockSound() {
  if ((!enabled && !music) || !window.AudioContext || document.hidden) return
  try {
    if (!context || context.state === 'closed') {
      context = new AudioContext()
      mixer = { music: createChannel(context, 'music'), effects: createChannel(context, 'effects') }
      player = undefined
    }
    if (context.state !== 'running') void context.resume().catch(() => {})
    if (music && !player) void startMusic(context)
  } catch {
    // Storage and gameplay must work even when a browser denies audio.
  }
}

export function playEffect(effect: keyof typeof effects) {
  if (!enabled || !levels.effects || !context || !mixer || context.state === 'closed') return
  const [start, end, duration] = effects[effect]
  const now = context.currentTime
  const tone = context.createOscillator()
  const gain = context.createGain()
  tone.type = effect === 'tap' ? 'sine' : 'triangle'
  tone.frequency.setValueAtTime(start, now)
  tone.frequency.exponentialRampToValueAtTime(end, now + duration * 0.6)
  gain.gain.setValueAtTime(0, now)
  const peak = effect === 'tap' ? 0.065 : 0.14
  gain.gain.linearRampToValueAtTime(peak, now + 0.008)
  gain.gain.exponentialRampToValueAtTime(peak * 0.38, now + duration * 0.45)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
  tone.connect(gain).connect(mixer.effects)
  tone.start(now)
  tone.stop(now + duration)
}

export function setSound(next: boolean) {
  enabled = next
  localStorage.setItem('sound', next ? 'on' : 'off')
  if (next) {
    unlockSound()
    playEffect('complete')
  }
}
