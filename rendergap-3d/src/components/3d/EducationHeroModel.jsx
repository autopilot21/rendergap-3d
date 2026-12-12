import React, { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const EDUCATION_MODEL_PATH = '/models/education-v5.glb'
const DRACO_DECODER_PATH = '/draco/'

useGLTF.setDecoderPath(DRACO_DECODER_PATH)
useGLTF.preload(EDUCATION_MODEL_PATH, DRACO_DECODER_PATH)

function disposeObjectResources(root) {
  if (!root) return
  const disposedGeometries = new Set()
  const disposedMaterials = new Set()
  const disposedTextures = new Set()

  root.traverse((node) => {
    if (node.geometry && !disposedGeometries.has(node.geometry)) {
      disposedGeometries.add(node.geometry)
      node.geometry.dispose()
    }
    if (node.material) {
      const materials = Array.isArray(node.material) ? node.material : [node.material]
      materials.forEach((mat) => {
        if (!mat || disposedMaterials.has(mat)) return
        disposedMaterials.add(mat)
        Object.values(mat).forEach((value) => {
          if (value && value.isTexture && value.userData?.clonedByModel && !disposedTextures.has(value)) {
            disposedTextures.add(value)
            value.dispose()
          }
        })
        mat.dispose()
      })
    }
  })
}

export function EducationFallbackMesh({ theme }) {
  const groupRef = useRef()

  useFrame((_, delta) => {
    if (!groupRef.current) return
    const dt = Math.min(delta, 0.05)
    groupRef.current.rotation.y += dt * 0.2
  })

  return (
    <group ref={groupRef}>
      <mesh>
        <sphereGeometry args={[1.6, 36, 36]} />
        <meshStandardMaterial
          color="#0a0a0c"
          roughness={0.28}
          metalness={0.75}
          emissive={theme.lightPrimary}
          emissiveIntensity={0.3}
          wireframe
        />
      </mesh>
    </group>
  )
}

/**
 * Floating Holographic Earth (`/models/education-v5.glb`) with Draco support,
 * normalized Box3 centering/scale, cyan (#38bdf8) holographic emissive accent,
 * subtle orbital depth, scroll-linked motion + pointer parallax, and full
 * WebGL resource disposal on unmount.
 */
export default function EducationHeroModel({
  theme,
  scrollProgressRef,
  mousePosRef,
  isMobile = false,
}) {
  const { scene } = useGLTF(EDUCATION_MODEL_PATH, DRACO_DECODER_PATH)
  const { gl } = useThree()
  const gridGeometry = useMemo(() => {
    const geometries = []
    const radius = 2.015

    for (let i = 0; i < 11; i++) {
      const latitude = ((i - 5) * Math.PI) / 12

      const geometry = new THREE.TorusGeometry(
        radius * Math.cos(latitude), 0.003, 4, 96
      )

      geometry.rotateX(Math.PI / 2)
      geometry.translate(0, radius * Math.sin(latitude), 0)
      geometries.push(geometry)
    }

    for (let i = 0; i < 12; i += 2) {
      const geometry = new THREE.TorusGeometry(
        radius, 0.003, 4, 96
      )

      geometry.rotateY((i * Math.PI) / 12)
      geometries.push(geometry)
    }

    const merged = mergeGeometries(geometries)
    geometries.forEach(g => g.dispose())

    return merged
  }, [])

  useEffect(() => {
    return () => gridGeometry.dispose()
  }, [gridGeometry])
  const particlePositions = useMemo(() => {
    const positions = new Float32Array(350 * 3)

    for (let i = 0; i < 350; i++) {
      const radius = 2.12 + Math.random() * 0.55
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)

      positions[i * 3] =
        radius * Math.sin(phi) * Math.cos(theta)

      positions[i * 3 + 1] =
        radius * Math.cos(phi)

      positions[i * 3 + 2] =
        radius * Math.sin(phi) * Math.sin(theta)
    }

    return positions
  }, [])
  const nodePositions = useMemo(() => {
    const cities = [
      [30.0444, 31.2357],    // 0 Cairo
      [51.5074, -0.1278],    // 1 London
      [40.7128, -74.0060],   // 2 New York
      [-23.5505, -46.6333],  // 3 Sao Paulo
      [-33.9249, 18.4241],   // 4 Cape Town
      [25.2048, 55.2708],    // 5 Dubai
      [35.6762, 139.6503],   // 6 Tokyo
      [1.3521, 103.8198],    // 7 Singapore
      [-33.8688, 151.2093],  // 8 Sydney
      [34.0522, -118.2437],  // 9 Los Angeles
    ]

    const radius = 2.06
    const longitudeOffset = 0

    const positions = cities.flatMap(([lat, lon]) => {
      const phi = THREE.MathUtils.degToRad(90 - lat)
      const theta = THREE.MathUtils.degToRad(
        lon + longitudeOffset
      )

      return [
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.cos(phi),
        -radius * Math.sin(phi) * Math.sin(theta)
      ]
    })

    return new Float32Array(positions)
  }, [])
  const { connectionPositions, connectionCurves } = useMemo(() => {
    const positions = []
    const curves = []

    const routes = [
      [0, 1], // Cairo - London
      [1, 2], // London - New York
      [2, 3], // New York - Sao Paulo
      [3, 4], // Sao Paulo - Cape Town
      [4, 5], // Cape Town - Dubai
      [5, 7], // Dubai - Singapore
      [7, 8], // Singapore - Sydney
      [7, 6], // Singapore - Tokyo
      [6, 9], // Tokyo - Los Angeles
      [9, 2], // Los Angeles - New York
    ]

    for (const [i, j] of routes) {

      const start = new THREE.Vector3().fromArray(nodePositions, i * 3)
      const end = new THREE.Vector3().fromArray(nodePositions, j * 3)

      const curve = new THREE.QuadraticBezierCurve3(
        start,
        start.clone().add(end).normalize().multiplyScalar(3.2),
        end
      )

      curves.push(curve)

      const points = curve.getPoints(32)

      for (let k = 0; k < points.length - 1; k++) {
        positions.push(...points[k].toArray())
        positions.push(...points[k + 1].toArray())
      }
    }

    return {
      connectionPositions: new Float32Array(positions),
      connectionCurves: curves
    }
  }, [nodePositions])
  const pulseRef = useRef()
  const pulseTimeRef = useRef(0)

  const pulsePositions = useMemo(() => {
    const positions = new Float32Array(connectionCurves.length * 3)

    connectionCurves.forEach((curve, i) => {
      curve.getPoint(i / connectionCurves.length)
        .toArray(positions, i * 3)
    })

    return positions
  }, [connectionCurves])

  const pulseVector = useMemo(() => new THREE.Vector3(), [])
  const stageRef = useRef()
  const autoRotationRef = useRef(0)
  const orbitRef = useRef()
  const orbitMatRef = useRef()
  const accentLightRef = useRef()
  const holographicMaterialsRef = useRef([])

  const targetPrimary = useMemo(() => new THREE.Color(theme.lightPrimary), [theme.lightPrimary])
  const currentPrimary = useRef(new THREE.Color(theme.lightPrimary))

  const prefersReducedMotion = useMemo(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }, [])

  const { normalizedGroup, clonedMaterials } = useMemo(() => {
    const cloned = scene.clone(true)
    const maxAniso = Math.min(8, gl.capabilities.getMaxAnisotropy() || 4)
    const materialsList = []

    cloned.traverse((obj) => {
      if (!obj.isMesh) return
      if (obj.geometry) {
        obj.geometry = obj.geometry.clone()
      }
      if (!obj.material) return

      const cloneMat = (mat) => {
        const m = mat.clone()
        ;['map', 'emissiveMap', 'roughnessMap', 'metalnessMap', 'normalMap'].forEach((key) => {
          const tex = m[key]
          if (tex) {
            const clonedTex = tex.clone()
            clonedTex.anisotropy = maxAniso
            clonedTex.userData = { ...clonedTex.userData, clonedByModel: true }
            clonedTex.needsUpdate = true
            m[key] = clonedTex
          }
        })
        if (m.map && !m.emissiveMap) {
          m.emissiveMap = m.map
        }
        if (m.emissive) {
          m.emissive.set('#38bdf8')
        }
        m.emissiveIntensity = isMobile ? 4.5 : 2.8
        m.color.set('#061522')
        m.toneMapped = false

        m.side = THREE.FrontSide
        m.transparent = true
        m.alphaTest = 0.10
        m.depthWrite = true
        m.depthTest = true

        m.needsUpdate = true
        materialsList.push(m)
        return m
      }

      obj.material = Array.isArray(obj.material)
        ? obj.material.map(cloneMat)
        : cloneMat(obj.material)
    })

    cloned.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(cloned)
    const size = new THREE.Vector3()
    const center = new THREE.Vector3()
    box.getSize(size)
    box.getCenter(center)

    const maxDim = Math.max(size.x, size.y, size.z, 0.0001)
    const normalizeScale = 4.0 / maxDim

    const wrapper = new THREE.Group()
    wrapper.add(cloned)
    wrapper.scale.setScalar(normalizeScale)
    wrapper.position.set(
      -center.x * normalizeScale,
      -center.y * normalizeScale,
      -center.z * normalizeScale
    )

    return {
      normalizedGroup: wrapper,
      clonedMaterials: materialsList,
    }
  }, [scene, gl, isMobile])

  useEffect(() => {
    holographicMaterialsRef.current = clonedMaterials
    // Ensure cloned textures/materials stay marked dirty on StrictMode remount
    clonedMaterials.forEach((m) => {
      if (m.map) m.map.needsUpdate = true
      if (m.emissiveMap) m.emissiveMap.needsUpdate = true
      m.needsUpdate = true
    })

    return () => {
      holographicMaterialsRef.current = []
      disposeObjectResources(normalizedGroup)
    }
  }, [normalizedGroup, clonedMaterials])

  useFrame((_, delta) => {
    if (typeof document !== 'undefined' && document.hidden) return

    const dt = Math.min(delta, 0.05)

    if (!prefersReducedMotion) {
      autoRotationRef.current += dt * 0.08
    }
    if (pulseRef.current && !prefersReducedMotion) {
      pulseTimeRef.current += dt * 0.35

      const attribute =
        pulseRef.current.geometry.attributes.position

      connectionCurves.forEach((curve, i) => {
        const t = (pulseTimeRef.current + i / connectionCurves.length) % 1

        curve.getPoint(t, pulseVector)

        attribute.setXYZ(
          i,
          pulseVector.x,
          pulseVector.y,
          pulseVector.z
        )
      })

      attribute.needsUpdate = true
    }
    const damp = prefersReducedMotion ? 1 : 1 - Math.exp(-3.4 * dt)

    currentPrimary.current.lerp(targetPrimary, damp)
    if (accentLightRef.current) accentLightRef.current.color.copy(currentPrimary.current)
    if (orbitMatRef.current) orbitMatRef.current.color.copy(currentPrimary.current)

    for (let i = 0; i < holographicMaterialsRef.current.length; i++) {
      const mat = holographicMaterialsRef.current[i]
      if (mat?.emissive) {
        mat.emissive.lerp(currentPrimary.current, damp)
      }
    }

    const scrollProgress = scrollProgressRef?.current ?? 0
    const mouse = mousePosRef?.current ?? { x: 0, y: 0 }
    const pose = theme.stagePose || { rotX: 0.12, rotY: -0.25 }
    const baseScale = isMobile ? 1.15 : 0.82

    if (stageRef.current) {
      const targetRotX =
        pose.rotX +
        (prefersReducedMotion ? 0 : scrollProgress * 0.32 + mouse.y * (isMobile ? 0.03 : 0.09))
      const targetRotY =
        pose.rotY +
        (prefersReducedMotion
          ? 0
          : autoRotationRef.current +
            scrollProgress * Math.PI * 1.45 +
            mouse.x * (isMobile ? 0.06 : 0.18))
      const depthScale = prefersReducedMotion
        ? baseScale
        : baseScale * (1 + Math.sin(scrollProgress * Math.PI) * 0.08)

      stageRef.current.rotation.x = THREE.MathUtils.lerp(
        stageRef.current.rotation.x,
        targetRotX,
        damp
      )
      stageRef.current.rotation.y = THREE.MathUtils.lerp(
        stageRef.current.rotation.y,
        targetRotY,
        damp
      )
      const nextScale = THREE.MathUtils.lerp(stageRef.current.scale.x, depthScale, damp)
      stageRef.current.scale.setScalar(nextScale)
      stageRef.current.position.z = THREE.MathUtils.lerp(
        stageRef.current.position.z,
        prefersReducedMotion ? 0 : Math.sin(scrollProgress * Math.PI) * 0.35,
        damp
      )
    }

    if (orbitRef.current && !prefersReducedMotion) {
      orbitRef.current.rotation.z = THREE.MathUtils.lerp(
        orbitRef.current.rotation.z,
        scrollProgress * Math.PI * 0.75,
        damp
      )
    }
  })

  return (
    <group ref={stageRef}>
      <primitive object={normalizedGroup} />
      {/* Atmospheric Glow */}
      <mesh>
        <sphereGeometry args={[2.04, 48, 48]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          side={THREE.FrontSide}
          blending={THREE.AdditiveBlending}
          uniforms={{
            glowColor: {
              value: new THREE.Color('#22d3ee')
            }
          }}
          vertexShader={`
            varying vec3 vNormal;
            varying vec3 vView;

            void main() {
              vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
              vNormal = normalize(normalMatrix * normal);
              vView = normalize(-mvPosition.xyz);
              gl_Position = projectionMatrix * mvPosition;
            }
          `}
          fragmentShader={`
            uniform vec3 glowColor;
            varying vec3 vNormal;
            varying vec3 vView;

            void main() {
              float rim = pow(
                1.0 - max(dot(normalize(vNormal), normalize(vView)), 0.0),
                5.0
              );

              gl_FragColor = vec4(glowColor, rim * 0.8);
            }
          `}
        />
      </mesh>
{/* Optimized Geographic Grid */}
<mesh geometry={gridGeometry}>
  <meshBasicMaterial
    color={theme.lightPrimary}
    transparent
    opacity={0.18}
    depthWrite={false}
    toneMapped={false}
  />
</mesh>
      <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[nodePositions, 3]}
        />
      </bufferGeometry>

      <pointsMaterial
        color="#67e8f9"
        size={0.065}
        transparent
        opacity={1}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
    {/* Holographic Connection Lines */}
    <lineSegments>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[connectionPositions, 3]}
        />
      </bufferGeometry>

      <lineBasicMaterial
        color="#67e8f9"
        transparent
        opacity={0.65}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </lineSegments>
    {/* Animated Data Pulses */}
    <points ref={pulseRef} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[pulsePositions, 3]}
          usage={THREE.DynamicDrawUsage}
        />
      </bufferGeometry>

      <shaderMaterial
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
        vertexShader={`
          void main() {
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);

            gl_PointSize = 65.0 / -mvPosition.z;
            gl_Position = projectionMatrix * mvPosition;
          }
        `}
        fragmentShader={`
          void main() {
            float dist = length(gl_PointCoord - vec2(0.5));

            float glow = exp(-dist * dist * 18.0);
            float edge = 1.0 - smoothstep(0.35, 0.5, dist);
            float core = 1.0 - smoothstep(0.0, 0.15, dist);

            vec3 color = mix(
              vec3(0.1, 0.8, 1.0),
              vec3(1.0),
              core
            );

            gl_FragColor = vec4(color, glow * edge);
          }
        `}
      />
    </points>
      {/* Neon Orbital Rings */}
      <group ref={orbitRef}>

        {/* Main Neon Orbit */}
        <group rotation={[Math.PI / 2.9, 0.38, 0]}>
          <mesh>
            <torusGeometry args={[2.38, 0.009, 8, 128]} />
            <meshBasicMaterial
              ref={orbitMatRef}
              color={theme.lightPrimary}
              transparent
              opacity={0.95}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>

          <mesh>
            <torusGeometry args={[2.38, 0.035, 8, 128]} />
            <meshBasicMaterial
              color="#2563eb"
              transparent
              opacity={0.12}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </group>

        {/* Secondary Orbit */}
        <mesh rotation={[0.65, -0.5, 0.8]}>
          <torusGeometry args={[2.25, 0.005, 6, 128]} />
          <meshBasicMaterial
            color={theme.lightPrimary}
            transparent
            opacity={0.65}
            depthWrite={false}
          />
        </mesh>

        {/* Third Orbit */}
        <mesh rotation={[1.9, 0.6, -0.5]}>
          <torusGeometry args={[2.48, 0.004, 6, 128]} />
          <meshBasicMaterial
            color={theme.lightPrimary}
            transparent
            opacity={0.45}
            depthWrite={false}
          />
        </mesh>

      </group>
      {/* Holographic Particles */}
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[particlePositions, 3]}
          />
        </bufferGeometry>

        <pointsMaterial
          color={theme.lightPrimary}
          size={0.028}
          transparent
          opacity={0.8}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </points>
      <pointLight ref={accentLightRef} intensity={2.0} distance={8} />
    </group>
  )
}
