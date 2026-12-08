// Single Global Audio Controller (Singleton) for RenderGap
// Completely decoupled from React render lifecycles.
// Guarantees zero duplicate Audio elements, zero orphan playback, and instant hard mute.

const TRACK_PATHS = {
  education: '/audio/schools.wav',
  vr: '/audio/entertainment.wav',
  arcade: '/audio/entertainment.wav',
  desktop: '/audio/realestate.wav',
  custom: '/audio/ambient.wav',
  architecture: '/audio/realestate.wav',
  // Legacy aliases kept safe if referenced
  spatial: '/audio/ambient.wav',
  schools: '/audio/schools.wav',
  entertainment: '/audio/entertainment.wav',
  realestate: '/audio/realestate.wav',
}

const FALLBACK_TRACK = '/audio/ambient.wav'
const TARGET_VOLUME = 0.08 // Gentle, warm low-volume ambient background gain

// Module-level singleton state
let isMuted = true // Strictly start muted by default
let currentTrack = 'education'
let activeAudio = null
let fadeTimer = null

// Track all audio instances ever created to guarantee hard kill
const trackedAudios = new Set()

/**
 * Hard kill: Instantly stops and silences all audio instances without delay.
 * Clears any active fade timers to prevent delayed volume restoration.
 */
export function stopAllAudio() {
  if (fadeTimer) {
    clearInterval(fadeTimer)
    fadeTimer = null
  }

  trackedAudios.forEach((audio) => {
    try {
      audio.muted = true
      audio.pause()
      audio.currentTime = 0
      audio.volume = 0
      audio.src = ''
    } catch {}
  })
  trackedAudios.clear()
  activeAudio = null
}

function getOrCreateAudioInstance() {
  if (typeof window === 'undefined') return null

  if (!activeAudio) {
    activeAudio = new Audio()
    activeAudio.loop = true
    activeAudio.volume = 0
    activeAudio.preload = 'auto'
    trackedAudios.add(activeAudio)

    activeAudio.onerror = () => {
      if (activeAudio) {
        try {
          activeAudio.pause()
          activeAudio.volume = 0
        } catch {}
      }
    }
  }

  return activeAudio
}

function rampVolumeUp(audio, targetVolume, durationMs = 600) {
  if (fadeTimer) {
    clearInterval(fadeTimer)
    fadeTimer = null
  }

  if (isMuted) {
    audio.volume = 0
    audio.pause()
    return
  }

  const steps = 15
  const stepTime = Math.max(16, Math.floor(durationMs / steps))
  let step = 0
  const startVol = audio.volume
  const delta = (targetVolume - startVol) / steps

  fadeTimer = setInterval(() => {
    if (isMuted) {
      clearInterval(fadeTimer)
      fadeTimer = null
      audio.volume = 0
      audio.pause()
      return
    }

    step++
    const newVol = Math.max(0, Math.min(1, startVol + delta * step))
    try {
      audio.volume = newVol
    } catch {}

    if (step >= steps) {
      clearInterval(fadeTimer)
      fadeTimer = null
      try {
        audio.volume = isMuted ? 0 : targetVolume
      } catch {}
    }
  }, stepTime)
}

export function playCurrentTrack() {
  if (isMuted || typeof window === 'undefined') return

  const audio = getOrCreateAudioInstance()
  if (!audio) return

  const trackUrl = TRACK_PATHS[currentTrack] || FALLBACK_TRACK

  if (audio.src && audio.src.includes(trackUrl) && !audio.paused) {
    rampVolumeUp(audio, TARGET_VOLUME)
    return
  }

  try {
    audio.muted = false
    audio.src = trackUrl
    audio.volume = 0
    const playPromise = audio.play()

    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          if (isMuted) {
            audio.pause()
            audio.volume = 0
            audio.currentTime = 0
          } else {
            rampVolumeUp(audio, TARGET_VOLUME)
          }
        })
        .catch(() => {
          // Autoplay policy or missing file: fail silently
        })
    }
  } catch {
    // Fail silently
  }
}

export function setAudioTrack(trackId) {
  currentTrack = trackId
  if (!isMuted) {
    playCurrentTrack()
  }
}

export function toggleMute() {
  isMuted = !isMuted

  if (isMuted) {
    stopAllAudio()
  } else {
    playCurrentTrack()
  }

  return !isMuted
}

export function isAudioActive() {
  return !isMuted
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (fadeTimer) {
        clearInterval(fadeTimer)
        fadeTimer = null
      }
      trackedAudios.forEach((audio) => {
        try {
          audio.pause()
          audio.volume = 0
        } catch {}
      })
    } else if (!isMuted) {
      playCurrentTrack()
    }
  })
}
