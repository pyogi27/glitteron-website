/**
 * The click of a light switch, for components/ui/LightToggle.tsx.
 *
 * Made with the Web Audio API rather than an audio file: nothing to download, nothing
 * to license. Only ever call it from a tap or key press. Browsers refuse sound before
 * one, and the store never plays sound by itself.
 */
let ctx: AudioContext | undefined

export function playSwitchClick(on: boolean): void {
  try {
    ctx ??= new AudioContext()
    void ctx.resume()
    const t = ctx.currentTime

    // The snap: a few milliseconds of filtered noise, pitched a little higher for "on".
    const length = Math.round(ctx.sampleRate * 0.03)
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 4
    const snap = ctx.createBufferSource()
    snap.buffer = buffer
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = on ? 2600 : 1900
    filter.Q.value = 0.8
    const snapGain = ctx.createGain()
    snapGain.gain.value = 0.35
    snap.connect(filter).connect(snapGain).connect(ctx.destination)
    snap.start(t)

    // The body: a short, low knock under it, so it reads as a wall switch and not a tick.
    const knock = ctx.createOscillator()
    knock.frequency.value = on ? 210 : 165
    const knockGain = ctx.createGain()
    knockGain.gain.setValueAtTime(0.12, t)
    knockGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.05)
    knock.connect(knockGain).connect(ctx.destination)
    knock.start(t)
    knock.stop(t + 0.06)
  } catch {
    // No Web Audio, or the browser refused: the switch still works in silence.
  }
}
