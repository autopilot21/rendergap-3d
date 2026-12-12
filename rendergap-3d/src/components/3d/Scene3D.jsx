import React, { Component, Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import EducationHeroModel, { EducationFallbackMesh } from './EducationHeroModel'
import { DEFAULT_DOMAIN, getDomainTheme } from '../../data/domains'
import { EffectComposer, Bloom } from '@react-three/postprocessing' 
import { BlendFunction } from 'postprocessing'
import VRHeroModel from './VRHeroModel'
import SceneTransition from './SceneTransition'

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error) {
    console.warn('WebGL stage fallback activated:', error)
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || null
    }
    return this.props.children
  }
}

function StudioLighting({ theme }) {
  const rimLightRef = useRef()
  const fillLightRef = useRef()
  const targetPrimary = useRef(new THREE.Color(theme.lightPrimary))
  const targetSecondary = useRef(new THREE.Color(theme.lightSecondary))

  useEffect(() => {
    targetPrimary.current.set(theme.lightPrimary)
    targetSecondary.current.set(theme.lightSecondary)
  }, [theme.lightPrimary, theme.lightSecondary])

  useFrame((_, delta) => {
    if (typeof document !== 'undefined' && document.hidden) return
    const dt = Math.min(delta, 0.05)
    const damp = 1 - Math.exp(-3.4 * dt)

    if (rimLightRef.current) rimLightRef.current.color.lerp(targetPrimary.current, damp)
    if (fillLightRef.current) fillLightRef.current.color.lerp(targetSecondary.current, damp)
  })

  return (
    <>
      <ambientLight intensity={0.45} color="#e2e8f0" />
      <directionalLight position={[6, 8, 7]} intensity={1.55} color="#ffffff" />
      <directionalLight
        ref={rimLightRef}
        position={[-7, 5, -6]}
        intensity={2.1}
        color={theme.lightPrimary}
      />
      <pointLight
        ref={fillLightRef}
        position={[5, -5, -4]}
        intensity={1.1}
        color={theme.lightSecondary}
      />
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#ffffff"
          position={[0, 6, 3]}
          rotation={[Math.PI / 2.4, 0, 0]}
          scale={[12, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.1}
          color="#94a3b8"
          position={[-7, 2, -4]}
          rotation={[0, Math.PI / 2.6, 0]}
          scale={[8, 5, 1]}
        />
        <Lightformer
          form="ring"
          intensity={1.3}
          color="#e2e8f0"
          position={[6, -2, -5]}
          rotation={[0, -Math.PI / 3, 0]}
          scale={4}
        />
      </Environment>
    </>
  )
}

function StageCameraRig({ theme, scrollProgressRef, mousePosRef, isMobile }) {
  const targetPos = useRef(new THREE.Vector3(0, 0.05, 7.2))

  useFrame((state, delta) => {
    if (typeof document !== 'undefined' && document.hidden) return
    const dt = Math.min(delta, 0.05)
    const damp = 1 - Math.exp(-3.4 * dt)

    const scroll = scrollProgressRef?.current ?? 0
    const mouse = mousePosRef?.current ?? { x: 0, y: 0 }
    const baseZ = (theme.stagePose?.camZ ?? 7.2) + (isMobile ? 0.5 : 0)

    targetPos.current.set(
      mouse.x * (isMobile ? 0.08 : 0.2),
      0.08 - scroll * 0.16 + mouse.y * (isMobile ? 0.06 : 0.12),
      baseZ
    )
    state.camera.position.lerp(targetPos.current, damp)
    state.camera.lookAt(0, 0, 0)
  })

  return null
}

/**
 * Unboxed React Three Fiber Canvas floating cleanly in space alongside
 * the 6 vertical scroll chapters.
 */
export default function Scene3D({
  activeDomain = DEFAULT_DOMAIN,
  scrollProgressRef,
  vrProgressRef,
  mousePosRef,
  enabled = true,
  paused = false,
}) {
  const [isMobile, setIsMobile] = useState(false)
  const [contextLost, setContextLost] = useState(false)

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024)
    handleResize()
    window.addEventListener('resize', handleResize, { passive: true })
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const theme = getDomainTheme(activeDomain)

  const FallbackVisual = (
    <div className="w-full h-full flex items-center justify-center pointer-events-none select-none">
      <div
        className="w-52 h-52 rounded-full blur-[80px] animate-pulse-glow"
        style={{ background: theme.cssVars['--accent-glow'] }}
      />
    </div>
  )

  return (
    <div className="canvas-container pointer-events-none select-none">
      {!enabled || contextLost ? (
        FallbackVisual
      ) : (
        <WebGLErrorBoundary fallback={FallbackVisual}>
          <Canvas
            frameloop={paused ? 'never' : 'always'}
            camera={{
              position: [0, 0.08, isMobile ? 7.8 : 7.2],
              fov: isMobile ? 44 : 40,
              near: 0.1,
              far: 100,
            }}
            dpr={isMobile ? 1.5 : 1}
            gl={{
              antialias: false,
              alpha: true,
              premultipliedAlpha: false,
              powerPreference: isMobile ? 'default' : 'high-performance',
              failIfMajorPerformanceCaveat: false,
            }}
            onCreated={({ gl }) => {
              const canvas = gl.domElement
              const handleLost = (event) => {
                event.preventDefault()
                setContextLost(true)
              }
              const handleRestored = () => setContextLost(false)

              canvas.addEventListener('webglcontextlost', handleLost, false)
              canvas.addEventListener('webglcontextrestored', handleRestored, false)
            }}
          >
            <StudioLighting theme={theme} />
            <StageCameraRig
              theme={theme}
              scrollProgressRef={scrollProgressRef}
              mousePosRef={mousePosRef}
              isMobile={isMobile}
            />
            <SceneTransition
              activeDomain={activeDomain}
              isMobile={isMobile}

              education={
                <Suspense fallback={<EducationFallbackMesh theme={theme} />}>
                  <EducationHeroModel
                    theme={getDomainTheme(
                      activeDomain === 'vr' ? 'education' : activeDomain
                    )}
                    scrollProgressRef={scrollProgressRef}
                    mousePosRef={mousePosRef}
                    isMobile={isMobile}
                  />
                </Suspense>
              }

              vr={
                <Suspense fallback={null}>
                  <VRHeroModel
                    paused={paused}
                    progressRef={vrProgressRef}
                    mousePosRef={mousePosRef}
                    isMobile={isMobile}
                  />
                </Suspense>
              }
            />

              <EffectComposer
                multisampling={0}
                frameBufferType={THREE.HalfFloatType}
              >
                <Bloom
                  blendFunction={BlendFunction.ADD}
                  intensity={activeDomain === 'vr' ? 0.6 : 3.0}
                  luminanceThreshold={activeDomain === 'vr' ? 1.0 : 0.4}
                  luminanceSmoothing={0.3}
                  mipmapBlur
                  resolutionScale={isMobile ? 0.25 : 0.5}
                />
              </EffectComposer>

            </Canvas>
        </WebGLErrorBoundary>
      )}
    </div>
  )
}
