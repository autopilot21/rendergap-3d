import { useRef, useLayoutEffect } from 'react'
import gsap from 'gsap'

export default function SceneTransition({
  activeDomain,
  education,
  vr,
  isMobile = false,
}) {
  const educationRef = useRef()
  const vrRef = useRef()
  const previousDomain = useRef(null)

  useLayoutEffect(() => {
    if (isMobile) {
      previousDomain.current = null
      return
    }

    const globe = educationRef.current
    const headset = vrRef.current

    if (!globe || !headset) return

    const isVR = activeDomain === 'vr'
    const previous = previousDomain.current

    previousDomain.current = activeDomain

    // Initial state
    if (previous === null) {
      globe.visible = !isVR
      headset.visible = isVR
      return
    }

    if ((previous === 'vr') === isVR) return

    const timeline = gsap.timeline()

    globe.visible = true
    headset.visible = true

    if (isVR) {
      // Hologram shutdown
      timeline.to(globe.scale, {
        x: 0.001,
        y: 0.001,
        z: 0.001,
        duration: 0.35,
        ease: 'power3.in',
      }, 0)

      // VR entrance
      timeline.fromTo(headset.position, {
        x: 7,
        y: -0.5,
        z: -1,
      }, {
        x: 0,
        y: 0,
        z: 0,
        duration: 0.65,
        ease: 'power3.out',
      }, 0.15)

      timeline.fromTo(headset.rotation, {
        y: -0.8,
        z: -0.12,
      }, {
        y: 0,
        z: 0,
        duration: 0.65,
        ease: 'power3.out',
      }, 0.15)

      timeline.call(() => {
        globe.visible = false
      }, [], 0.35)

    } else {
      // VR exit
      timeline.to(headset.position, {
        x: 7,
        y: -0.5,
        z: -1,
        duration: 0.45,
        ease: 'power2.in',
      }, 0)

      // Hologram startup
      timeline.fromTo(globe.scale, {
        x: 0.001,
        y: 0.001,
        z: 0.001,
      }, {
        x: 1,
        y: 1,
        z: 1,
        duration: 0.55,
        ease: 'power3.out',
      }, 0.25)

      timeline.call(() => {
        headset.visible = false
      }, [], 0.45)
    }

    return () => timeline.kill()

  }, [activeDomain, isMobile])

  // Mobile: mount only the required model
  if (isMobile) {
    return activeDomain === 'vr' ? vr : education
  }

  // Desktop: cinematic transition
  return (
    <>
      <group ref={educationRef}>
        {education}
      </group>

      <group ref={vrRef}>
        {vr}
      </group>
    </>
  )
}