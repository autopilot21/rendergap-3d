import { useMemo, useRef, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import VRHolograms from './VRHolograms'

export default function VRHeroModel({
  progressRef,
  mousePosRef,
  isMobile,
  paused = false,
}) {
  const rootRef = useRef()
  const smoothProgress = useRef(0)
  const mobileProgress = useRef(0)
  const mobileElapsed = useRef(0)
  useEffect(() => {
    console.log('VR Status:', { isMobile, paused })

    if (isMobile && paused) {
        mobileElapsed.current = 0
        mobileProgress.current = 0
        smoothProgress.current = 0
    }
    }, [isMobile, paused])

  const { scene } = useGLTF('/models/vr-optimized.glb')

  const { model, parts } = useMemo(() => {
    const clone = scene.clone(true)

    const box = new THREE.Box3().setFromObject(clone)
    const size = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())

    const scale = 4 / Math.max(size.x, size.y, size.z)

    const wrapper = new THREE.Group()

    wrapper.scale.setScalar(scale)
    wrapper.position.copy(center.multiplyScalar(-scale))
    wrapper.add(clone)
    wrapper.updateMatrixWorld(true)

    const parts = []

    clone.traverse((child) => {
      if (!child.isMesh) return

      const direction = child.userData.explodeOffset

      if (!direction) return

      const inverse = new THREE.Matrix3()
        .setFromMatrix4(child.parent.matrixWorld)
        .invert()

      const offset = new THREE.Vector3()
        .fromArray(direction)
        .applyMatrix3(inverse)

      let start = 0.08
      let end = 0.28

      if (/Front_/.test(child.name)) {
        start = 0.22
        end = 0.40
      } else if (/Strap|Side_Arm/.test(child.name)) {
        start = 0.15
        end = 0.35
      }

      parts.push({
        mesh: child,
        original: child.position.clone(),
        offset,
        start,
        end,
      })
    })

    console.log('VR optimized parts:', parts.length)

    return { model: wrapper, parts }
  }, [scene])

  useFrame((_, delta) => {
    if (!rootRef.current || document.hidden || (isMobile && paused)) return

    const dt = Math.min(delta, 0.05)

    if (isMobile) {
      mobileElapsed.current += dt
      mobileProgress.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 1 : Math.min(1, Math.max(0, mobileElapsed.current - 1.0) / 3.75)
    }
    smoothProgress.current = THREE.MathUtils.damp(
      smoothProgress.current,
      isMobile ? mobileProgress.current : (progressRef?.current ?? 0),
      6,
      dt
    )

    const progress = smoothProgress.current
    const strength = isMobile ? 0.45 : 0.8

    for (const part of parts) {
      const assembly = THREE.MathUtils.smoothstep(
        progress,
        part.start,
        part.end
      )

      part.mesh.position
        .copy(part.original)
        .addScaledVector(
          part.offset,
          (1 - assembly) * strength
        )
    }

    const rotation = THREE.MathUtils.smoothstep(
        progress,
        0.08,
        0.45
    )

    const mouse = mousePosRef?.current ?? { x: 0, y: 0 }

    rootRef.current.rotation.y = THREE.MathUtils.damp(
      rootRef.current.rotation.y,
      THREE.MathUtils.lerp(-1.1, -0.35, rotation)
        + mouse.x * 0.08,
      4,
      dt
    )

    rootRef.current.rotation.x = THREE.MathUtils.damp(
      rootRef.current.rotation.x,
      THREE.MathUtils.lerp(0.25, 0.08, rotation),
      4,
      dt
    )

    rootRef.current.scale.setScalar(
      THREE.MathUtils.lerp(
        isMobile ? 0.78 : 0.65,
        isMobile ? 1.15 : 1,
        rotation
      )
    )
  })

  return (
    <group>
        <group ref={rootRef} rotation={[0.25, -1.1, 0]}>
        <primitive object={model} dispose={null} />
        </group>
        <VRHolograms
        progressRef={isMobile ? mobileProgress : progressRef}
        isMobile={isMobile}
        />
    </group>
  )
}
