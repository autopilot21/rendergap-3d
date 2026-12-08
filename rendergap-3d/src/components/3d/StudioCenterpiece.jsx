import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { ContactShadows, useGLTF } from '@react-three/drei'
import * as THREE from 'three'

const GLB_MAGIC = 0x46546c67 // 'glTF' binary magic header

class ModelErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch() {
    // Fall back silently to procedural centerpiece mesh
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback
    }
    return this.props.children
  }
}

async function isValidGlbAvailable(url, signal) {
  try {
    const headRes = await fetch(url, { method: 'HEAD', signal })
    if (headRes.ok) {
      const contentType = (headRes.headers.get('content-type') || '').toLowerCase()
      return !contentType.includes('text/html')
    }
    if (headRes.status !== 405) return false

    const rangeRes = await fetch(url, {
      headers: { Range: 'bytes=0-15' },
      signal,
    })
    if (!rangeRes.ok) return false
    const contentType = (rangeRes.headers.get('content-type') || '').toLowerCase()
    if (contentType.includes('text/html')) return false
    const buffer = await rangeRes.arrayBuffer()
    if (buffer.byteLength < 12) return false
    return new DataView(buffer).getUint32(0, true) === GLB_MAGIC
  } catch {
    return false
  }
}

/**
 * Loads an active track's `.glb` model via drei's `useGLTF`, normalizes its Box3
 * dimensions so all 5 models share a centered, consistent visual scale, and applies
 * subtle scroll-driven orientation (no aimless spin).
 */
function GlbTrackModel({ url, theme, scrollProgress, isMobile, prefersReducedMotion }) {
  const { scene } = useGLTF(url)
  const modelGroupRef = useRef()
  const accentLightRef = useRef()
  const targetPrimary = useMemo(() => new THREE.Color(theme.lightPrimary), [theme.lightPrimary])
  const currentPrimary = useRef(new THREE.Color(theme.lightPrimary))

  const { normalizedGroup, shadowY } = useMemo(() => {
    const cloned = scene.clone(true)
    cloned.updateMatrixWorld(true)

    const box = new THREE.Box3().setFromObject(cloned)
    const size = new THREE.Vector3()
    const center = new THREE.Vector3()
    box.getSize(size)
    box.getCenter(center)

    const maxDim = Math.max(size.x, size.y, size.z, 0.0001)
    const normalizeScale = 4.6 / maxDim

    const wrapper = new THREE.Group()
    wrapper.add(cloned)
    wrapper.scale.setScalar(normalizeScale)
    wrapper.position.set(
      -center.x * normalizeScale,
      -center.y * normalizeScale,
      -center.z * normalizeScale
    )

    const halfHeight = (size.y * normalizeScale) / 2
    return {
      normalizedGroup: wrapper,
      shadowY: -Math.max(1.4, Math.min(2.6, halfHeight + 0.18)),
    }
  }, [scene])

  useFrame((_, delta) => {
    if (typeof document !== 'undefined' && document.hidden) return
    const dt = Math.min(delta, 0.05)
    const damp = prefersReducedMotion ? 1 : 1 - Math.exp(-4.2 * dt)

    currentPrimary.current.lerp(targetPrimary, damp)
    if (accentLightRef.current) {
      accentLightRef.current.color.copy(currentPrimary.current)
    }

    if (modelGroupRef.current) {
      const targetScale = isMobile ? 0.78 : 0.96
      modelGroupRef.current.scale.lerp(
        new THREE.Vector3(targetScale, targetScale, targetScale),
        damp
      )
      const pose = theme.centerpiecePose
      if (pose) {
        modelGroupRef.current.rotation.x = THREE.MathUtils.lerp(
          modelGroupRef.current.rotation.x,
          pose.coreRot[0] + scrollProgress * 0.12,
          damp
        )
        modelGroupRef.current.rotation.y = THREE.MathUtils.lerp(
          modelGroupRef.current.rotation.y,
          pose.coreRot[1] + scrollProgress * 0.25,
          damp
        )
      }
    }
  })

  return (
    <group>
      <group ref={modelGroupRef}>
        <primitive object={normalizedGroup} />
        <pointLight ref={accentLightRef} intensity={2.2} distance={9} />
      </group>
      <ContactShadows
        position={[0, shadowY, 0]}
        opacity={0.5}
        scale={11}
        blur={2.4}
        far={6}
        resolution={256}
        frames={1}
        color="#000000"
      />
    </group>
  )
}

/**
 * Clean fallback mesh when a `.glb` asset is temporarily missing or loading inside `<Suspense>`.
 * Dark obsidian faceted core + brushed titanium calibration gimbals that adapt per track & scroll.
 */
function FallbackCenterpiece({ theme, scrollProgress, isMobile, prefersReducedMotion }) {
  const rootRef = useRef()
  const coreGroupRef = useRef()
  const ringARef = useRef()
  const ringBRef = useRef()
  const ringCRef = useRef()

  const coreEdgeMatRef = useRef()
  const cageEdgeMatRef = useRef()
  const nucleusMatRef = useRef()
  const ringAMatRef = useRef()
  const ringBMatRef = useRef()
  const ringCMatRef = useRef()
  const innerLightRef = useRef()

  const targetPrimary = useMemo(() => new THREE.Color(theme.lightPrimary), [theme.lightPrimary])
  const targetSecondary = useMemo(() => new THREE.Color(theme.lightSecondary), [theme.lightSecondary])
  const currentPrimary = useRef(new THREE.Color(theme.lightPrimary))
  const currentSecondary = useRef(new THREE.Color(theme.lightSecondary))

  const { coreEdges, cageEdges } = useMemo(() => {
    const coreGeom = new THREE.IcosahedronGeometry(1.38, 0)
    const cageGeom = new THREE.OctahedronGeometry(2.08, 0)
    return {
      coreEdges: new THREE.EdgesGeometry(coreGeom),
      cageEdges: new THREE.EdgesGeometry(cageGeom),
    }
  }, [])

  useEffect(() => {
    return () => {
      coreEdges.dispose()
      cageEdges.dispose()
    }
  }, [coreEdges, cageEdges])

  useFrame((_, delta) => {
    if (typeof document !== 'undefined' && document.hidden) return

    const dt = Math.min(delta, 0.05)
    const damp = prefersReducedMotion ? 1 : 1 - Math.exp(-4.2 * dt)

    currentPrimary.current.lerp(targetPrimary, damp)
    currentSecondary.current.lerp(targetSecondary, damp)

    if (coreEdgeMatRef.current) coreEdgeMatRef.current.color.copy(currentPrimary.current)
    if (cageEdgeMatRef.current) cageEdgeMatRef.current.color.copy(currentSecondary.current)
    if (nucleusMatRef.current) nucleusMatRef.current.emissive.copy(currentPrimary.current)
    if (ringAMatRef.current) ringAMatRef.current.emissive.copy(currentSecondary.current)
    if (ringBMatRef.current) ringBMatRef.current.emissive.copy(currentPrimary.current)
    if (ringCMatRef.current) ringCMatRef.current.emissive.copy(currentPrimary.current)
    if (innerLightRef.current) innerLightRef.current.color.copy(currentPrimary.current)

    if (rootRef.current) {
      const targetScale = isMobile ? 0.78 : 0.96
      rootRef.current.scale.lerp(
        new THREE.Vector3(targetScale, targetScale, targetScale),
        damp
      )
    }

    const pose = theme.centerpiecePose
    const scrollPhase = scrollProgress * Math.PI * 0.42

    if (coreGroupRef.current && pose) {
      coreGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        coreGroupRef.current.rotation.x,
        pose.coreRot[0] + scrollProgress * 0.35,
        damp
      )
      coreGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        coreGroupRef.current.rotation.y,
        pose.coreRot[1] + scrollPhase,
        damp
      )
      coreGroupRef.current.rotation.z = THREE.MathUtils.lerp(
        coreGroupRef.current.rotation.z,
        pose.coreRot[2],
        damp
      )
    }

    if (ringARef.current && pose) {
      ringARef.current.rotation.x = THREE.MathUtils.lerp(
        ringARef.current.rotation.x,
        pose.ringA[0] + scrollProgress * 0.25,
        damp
      )
      ringARef.current.rotation.y = THREE.MathUtils.lerp(
        ringARef.current.rotation.y,
        pose.ringA[1] - scrollPhase * 0.6,
        damp
      )
      ringARef.current.rotation.z = THREE.MathUtils.lerp(
        ringARef.current.rotation.z,
        pose.ringA[2],
        damp
      )
    }

    if (ringBRef.current && pose) {
      ringBRef.current.rotation.x = THREE.MathUtils.lerp(
        ringBRef.current.rotation.x,
        pose.ringB[0] - scrollProgress * 0.3,
        damp
      )
      ringBRef.current.rotation.y = THREE.MathUtils.lerp(
        ringBRef.current.rotation.y,
        pose.ringB[1] + scrollPhase * 0.85,
        damp
      )
      ringBRef.current.rotation.z = THREE.MathUtils.lerp(
        ringBRef.current.rotation.z,
        pose.ringB[2],
        damp
      )
    }

    if (ringCRef.current && pose) {
      ringCRef.current.rotation.x = THREE.MathUtils.lerp(
        ringCRef.current.rotation.x,
        pose.ringC[0],
        damp
      )
      ringCRef.current.rotation.y = THREE.MathUtils.lerp(
        ringCRef.current.rotation.y,
        pose.ringC[1] - scrollPhase * 1.1,
        damp
      )
      ringCRef.current.rotation.z = THREE.MathUtils.lerp(
        ringCRef.current.rotation.z,
        pose.ringC[2] + scrollProgress * 0.25,
        damp
      )
    }
  })

  return (
    <group ref={rootRef}>
      <group ref={coreGroupRef}>
        <mesh>
          <icosahedronGeometry args={[1.38, 0]} />
          <meshStandardMaterial color="#0c1324" roughness={0.16} metalness={0.92} />
        </mesh>

        <lineSegments geometry={coreEdges}>
          <lineBasicMaterial
            ref={coreEdgeMatRef}
            color={theme.lightPrimary}
            transparent
            opacity={0.85}
          />
        </lineSegments>

        <mesh>
          <icosahedronGeometry args={[1.72, 1]} />
          <meshPhysicalMaterial
            color="#0f172a"
            roughness={0.12}
            metalness={0.1}
            transmission={0.35}
            thickness={0.6}
            transparent
            opacity={0.28}
          />
        </mesh>

        <lineSegments geometry={cageEdges}>
          <lineBasicMaterial
            ref={cageEdgeMatRef}
            color={theme.lightSecondary}
            transparent
            opacity={0.36}
          />
        </lineSegments>

        <mesh>
          <sphereGeometry args={[0.36, 24, 24]} />
          <meshStandardMaterial
            ref={nucleusMatRef}
            color="#f8fafc"
            emissive={theme.lightPrimary}
            emissiveIntensity={2.1}
            roughness={0.1}
          />
        </mesh>

        <pointLight ref={innerLightRef} intensity={2.4} distance={8} />
      </group>

      <group ref={ringARef}>
        <mesh>
          <torusGeometry args={[3.95, 0.022, 16, 128]} />
          <meshStandardMaterial
            ref={ringAMatRef}
            color="#1e293b"
            emissive={theme.lightSecondary}
            emissiveIntensity={0.35}
            metalness={0.92}
            roughness={0.18}
          />
        </mesh>
        <mesh position={[3.95, 0, 0]}>
          <sphereGeometry args={[0.075, 16, 16]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive={theme.lightPrimary}
            emissiveIntensity={2.2}
            roughness={0.15}
          />
        </mesh>
        <mesh position={[-3.95, 0, 0]}>
          <sphereGeometry args={[0.055, 16, 16]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
        </mesh>
      </group>

      <group ref={ringBRef}>
        <mesh>
          <torusGeometry args={[3.32, 0.018, 16, 128]} />
          <meshStandardMaterial
            ref={ringBMatRef}
            color="#334155"
            emissive={theme.lightPrimary}
            emissiveIntensity={0.42}
            metalness={0.9}
            roughness={0.16}
            transparent
            opacity={0.9}
          />
        </mesh>
        <mesh position={[0, 3.32, 0]}>
          <sphereGeometry args={[0.068, 16, 16]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive={theme.lightPrimary}
            emissiveIntensity={2.0}
            roughness={0.15}
          />
        </mesh>
      </group>

      <group ref={ringCRef}>
        <mesh>
          <torusGeometry args={[2.72, 0.015, 16, 128]} />
          <meshStandardMaterial
            ref={ringCMatRef}
            color="#475569"
            emissive={theme.lightPrimary}
            emissiveIntensity={0.38}
            metalness={0.88}
            roughness={0.2}
            transparent
            opacity={0.82}
          />
        </mesh>
      </group>
    </group>
  )
}

export default function StudioCenterpiece({
  theme,
  scrollProgress = 0,
  isMobile = false,
}) {
  const [verifiedUrl, setVerifiedUrl] = useState(null)
  const baseRingMatRef = useRef()
  const targetPrimary = useMemo(() => new THREE.Color(theme.lightPrimary), [theme.lightPrimary])
  const currentPrimary = useRef(new THREE.Color(theme.lightPrimary))

  const prefersReducedMotion = useMemo(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    let mounted = true
    const candidate = theme.modelPath

    if (!candidate) {
      return () => controller.abort()
    }

    isValidGlbAvailable(candidate, controller.signal).then((valid) => {
      if (mounted) {
        setVerifiedUrl(valid ? candidate : null)
      }
    })

    return () => {
      mounted = false
      controller.abort()
    }
  }, [theme.modelPath])

  const activeGlbUrl = verifiedUrl === theme.modelPath ? verifiedUrl : null

  useFrame((_, delta) => {
    if (typeof document !== 'undefined' && document.hidden) return
    const dt = Math.min(delta, 0.05)
    const damp = prefersReducedMotion ? 1 : 1 - Math.exp(-4.2 * dt)
    currentPrimary.current.lerp(targetPrimary, damp)
    if (baseRingMatRef.current) {
      baseRingMatRef.current.color.copy(currentPrimary.current)
    }
  })

  const fallbackNode = (
    <FallbackCenterpiece
      theme={theme}
      scrollProgress={scrollProgress}
      isMobile={isMobile}
      prefersReducedMotion={prefersReducedMotion}
    />
  )

  return (
    <group>
      {activeGlbUrl ? (
        <ModelErrorBoundary key={activeGlbUrl} fallback={fallbackNode}>
          <Suspense fallback={fallbackNode}>
            <GlbTrackModel
              url={activeGlbUrl}
              theme={theme}
              scrollProgress={scrollProgress}
              isMobile={isMobile}
              prefersReducedMotion={prefersReducedMotion}
            />
          </Suspense>
        </ModelErrorBoundary>
      ) : (
        fallbackNode
      )}

      {/* Subtle Studio Depth Base Ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -2.55, 0]}>
        <torusGeometry args={[4.5, 0.01, 12, 128]} />
        <meshBasicMaterial
          ref={baseRingMatRef}
          color={theme.lightPrimary}
          transparent
          opacity={0.22}
        />
      </mesh>
    </group>
  )
}
