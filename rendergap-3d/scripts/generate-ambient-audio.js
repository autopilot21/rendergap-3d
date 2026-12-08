import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const outputDir = path.join(__dirname, '..', 'public', 'audio')

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true })
}

/**
 * Encodes 16-bit PCM stereo WAV buffer from float samples [-1.0, 1.0].
 */
function encodeWav(leftSamples, rightSamples, sampleRate = 44100) {
  const numSamples = leftSamples.length
  const numChannels = 2
  const bitsPerSample = 16
  const bytesPerSample = bitsPerSample / 8
  const blockAlign = numChannels * bytesPerSample
  const byteRate = sampleRate * blockAlign
  const dataSize = numSamples * blockAlign
  const buffer = Buffer.alloc(44 + dataSize)

  // RIFF header
  buffer.write('RIFF', 0)
  buffer.writeUInt32LE(36 + dataSize, 4)
  buffer.write('WAVE', 8)

  // fmt subchunk
  buffer.write('fmt ', 12)
  buffer.writeUInt32LE(16, 16) // Subchunk1Size (16 for PCM)
  buffer.writeUInt16LE(1, 20)  // AudioFormat (1 for PCM)
  buffer.writeUInt16LE(numChannels, 22)
  buffer.writeUInt32LE(sampleRate, 24)
  buffer.writeUInt32LE(byteRate, 28)
  buffer.writeUInt16LE(blockAlign, 32)
  buffer.writeUInt16LE(bitsPerSample, 34)

  // data subchunk
  buffer.write('data', 36)
  buffer.writeUInt32LE(dataSize, 40)

  // Write 16-bit signed PCM samples
  let offset = 44
  for (let i = 0; i < numSamples; i++) {
    const l = Math.max(-1, Math.min(1, leftSamples[i]))
    const r = Math.max(-1, Math.min(1, rightSamples[i]))

    const sampleL = l < 0 ? l * 0x8000 : l * 0x7fff
    const sampleR = r < 0 ? r * 0x8000 : r * 0x7fff

    buffer.writeInt16LE(Math.floor(sampleL), offset)
    buffer.writeInt16LE(Math.floor(sampleR), offset + 2)
    offset += 4
  }

  return buffer
}

/**
 * Synthesizes a clean, peaceful, warm ambient chord loop (10s, 44.1kHz).
 * Uses pure harmonic sine waves with gentle amplitude breathing and zero phase distortion.
 */
function synthesizeCleanAmbientTrack({ freqs, duration = 10, sampleRate = 44100, masterGain = 0.08 }) {
  const numSamples = Math.floor(duration * sampleRate)
  const left = new Float32Array(numSamples)
  const right = new Float32Array(numSamples)

  // Smooth crossfade window to ensure completely click-free looping
  const fadeDuration = 1.5
  const fadeSamples = Math.floor(fadeDuration * sampleRate)

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate
    let sampleL = 0
    let sampleR = 0

    // Pure harmonic sine waves with fixed frequencies (zero frequency modulation / zero static)
    freqs.forEach((freq, idx) => {
      // Subtle stereo panning per note for spatial depth
      const pan = -0.3 + (idx / Math.max(1, freqs.length - 1)) * 0.6
      const panL = Math.cos((pan + 1) * Math.PI * 0.25)
      const panR = Math.sin((pan + 1) * Math.PI * 0.25)

      // Very slow, gentle amplitude breath (0.1 Hz = 10s cycle)
      const breath = 1.0 + 0.1 * Math.sin(2 * Math.PI * (0.1 + idx * 0.03) * t)

      // PURE SINE WAVE - No phase jitter, no static, no noise
      const osc = Math.sin(2 * Math.PI * freq * t)

      sampleL += osc * breath * panL
      sampleR += osc * breath * panR
    })

    // Average across voices and scale by gentle masterGain
    sampleL = (sampleL / freqs.length) * masterGain
    sampleR = (sampleR / freqs.length) * masterGain

    // Smooth cosine envelope at boundaries for click-free loop
    let envelope = 1.0
    if (i < fadeSamples) {
      envelope = Math.sin((i / fadeSamples) * (Math.PI / 2))
    } else if (i > numSamples - fadeSamples) {
      envelope = Math.sin(((numSamples - i) / fadeSamples) * (Math.PI / 2))
    }

    left[i] = sampleL * envelope
    right[i] = sampleR * envelope
  }

  return encodeWav(left, right, sampleRate)
}

// 1. Schools: F-Major Triad (F3: 174.61Hz, C4: 261.63Hz, A4: 440.0Hz) — Peaceful & Academic
const schoolsBuffer = synthesizeCleanAmbientTrack({
  freqs: [174.61, 261.63, 440.0],
  duration: 10,
  masterGain: 0.08,
})
fs.writeFileSync(path.join(outputDir, 'schools.wav'), schoolsBuffer)
console.log('✓ Generated clean public/audio/schools.wav (zero noise)')

// 2. Entertainment: D-Minor Triad (D3: 146.83Hz, A3: 220.0Hz, F4: 349.23Hz) — Deep & Serene
const entertainmentBuffer = synthesizeCleanAmbientTrack({
  freqs: [146.83, 220.0, 349.23],
  duration: 10,
  masterGain: 0.08,
})
fs.writeFileSync(path.join(outputDir, 'entertainment.wav'), entertainmentBuffer)
console.log('✓ Generated clean public/audio/entertainment.wav (zero noise)')

// 3. Real Estate: G-Major Triad (G3: 196.0Hz, D4: 293.66Hz, B4: 493.88Hz) — Calming & Prestigious
const realestateBuffer = synthesizeCleanAmbientTrack({
  freqs: [196.0, 293.66, 493.88],
  duration: 10,
  masterGain: 0.08,
})
fs.writeFileSync(path.join(outputDir, 'realestate.wav'), realestateBuffer)
console.log('✓ Generated clean public/audio/realestate.wav (zero noise)')

// 4. Ambient Fallback: C-Major Triad (C3: 130.81Hz, G3: 196.0Hz, E4: 329.63Hz)
const ambientBuffer = synthesizeCleanAmbientTrack({
  freqs: [130.81, 196.0, 329.63],
  duration: 10,
  masterGain: 0.08,
})
fs.writeFileSync(path.join(outputDir, 'ambient.wav'), ambientBuffer)
console.log('✓ Generated clean public/audio/ambient.wav (zero noise)')
