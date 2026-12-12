import { useRef, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { Billboard } from '@react-three/drei'
import * as THREE from 'three'

const COLOR = '#b084ff'
const GLOW_COLOR = new THREE.Color(COLOR).multiplyScalar(2.2)

// ==========================================
// Holographic Material
// ==========================================

function GlowMaterial() {
  return (
    <meshBasicMaterial
      color={GLOW_COLOR}
      toneMapped={false}
    />
  )
}

// ==========================================
// Circular Ring
// ==========================================

function Ring({
  radius = 0.35,
  rotation = [0, 0, 0],
}) {
  return (
    <mesh rotation={rotation}>
      <torusGeometry args={[radius, 0.007, 6, 48]} />
      <GlowMaterial />
    </mesh>
  )
}

// ==========================================
// Elliptical Orbit
// ==========================================

function EllipseRing({
  radiusX = 0.36,
  radiusY = 0.13,
}) {
  const geometry = useMemo(() => {
    const points = []

    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2

      points.push(
        new THREE.Vector3(
          Math.cos(a) * radiusX,
          Math.sin(a) * radiusY,
          0
        )
      )
    }

    const curve = new THREE.CatmullRomCurve3(
      points,
      true
    )

    return new THREE.TubeGeometry(
      curve,
      64,
      0.007,
      6,
      true
    )
  }, [radiusX, radiusY])

  useEffect(() => {
    return () => geometry.dispose()
  }, [geometry])

  return (
    <mesh geometry={geometry}>
      <GlowMaterial />
    </mesh>
  )
}

// ==========================================
// Atom
// ==========================================

function Atom() {
  const electrons = useRef([])
  const time = useRef(0)

  const RX = 0.36
  const RY = 0.13

  useFrame((_, delta) => {
    if (document.hidden) return

    time.current += Math.min(delta, 0.05)

    electrons.current.forEach((electron, i) => {
      if (!electron) return

      const a =
        time.current * 1.8 +
        i * Math.PI * 2 / 3

      electron.position.set(
        Math.cos(a) * RX,
        Math.sin(a) * RY,
        0
      )
    })
  })

  return (
    <Billboard follow>

      {/* Nucleus */}
      <mesh>
        <sphereGeometry args={[0.055, 16, 16]} />
        <GlowMaterial />
      </mesh>

      {/* Three symmetrical elliptical orbits */}
      {[0, Math.PI / 3, Math.PI * 2 / 3].map(
        (angle, i) => (
          <group
            key={i}
            rotation={[0, 0, angle]}
          >
            <EllipseRing
              radiusX={RX}
              radiusY={RY}
            />

            {/* Moving electron */}
            <mesh
              ref={(el) => {
                electrons.current[i] = el
              }}
              position={[RX, 0, 0]}
            >
              <sphereGeometry args={[0.027, 12, 12]} />

              <meshBasicMaterial
                color={new THREE.Color(
                  '#e9d5ff'
                ).multiplyScalar(2)}
                toneMapped={false}
              />
            </mesh>
          </group>
        )
      )}

    </Billboard>
  )
}

// ==========================================
// Globe
// ==========================================

function Globe() {
  const globe = useRef()

  useFrame((_, delta) => {
    if (!globe.current || document.hidden) return

    globe.current.rotation.y +=
      Math.min(delta, 0.05) * 0.35
  })

  return (
    <group ref={globe}>

      {/* Longitude */}
      {Array.from({ length: 6 }, (_, i) => (
        <Ring
          key={i}
          rotation={[0, i * Math.PI / 6, 0]}
        />
      ))}

      {/* Latitude */}
      {[-0.24, -0.12, 0, 0.12, 0.24].map((y) => (
        <group key={y} position={[0, y, 0]}>
          <Ring
            radius={Math.sqrt(0.35 ** 2 - y ** 2)}
            rotation={[Math.PI / 2, 0, 0]}
          />
        </group>
      ))}

    </group>
  )
}

// ==========================================
// Clean Architectural Edges
// ==========================================

function EdgeBox({
  position = [0, 0, 0],
  size,
}) {
  const geometry = useMemo(() => {
    const box = new THREE.BoxGeometry(...size)
    const edges = new THREE.EdgesGeometry(box)

    box.dispose()

    return edges
  }, [size[0], size[1], size[2]])

  useEffect(() => {
    return () => geometry.dispose()
  }, [geometry])

  return (
    <lineSegments
      position={position}
      geometry={geometry}
    >
      <lineBasicMaterial
        color={GLOW_COLOR}
        toneMapped={false}
      />
    </lineSegments>
  )
}

// ==========================================
// Classical Triangular Roof
// ==========================================

function TempleRoof() {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape()

    shape.moveTo(-0.39, 0)
    shape.lineTo(0, 0.19)
    shape.lineTo(0.39, 0)
    shape.closePath()

    const roof = new THREE.ExtrudeGeometry(
      shape,
      {
        depth: 0.20,
        bevelEnabled: false,
        steps: 1,
      }
    )

    roof.translate(0, 0, -0.10)

    const edges = new THREE.EdgesGeometry(roof)

    roof.dispose()

    return edges
  }, [])

  useEffect(() => {
    return () => geometry.dispose()
  }, [geometry])

  return (
    <lineSegments
      geometry={geometry}
      position={[0, 0.23, 0]}
    >
      <lineBasicMaterial
        color={GLOW_COLOR}
        toneMapped={false}
      />
    </lineSegments>
  )
}

// ==========================================
// Classical Column
// ==========================================

function Column({ x }) {
  return (
    <group position={[x, 0, 0]}>

      {/* Column base */}
      <EdgeBox
        position={[0, -0.17, 0]}
        size={[0.10, 0.035, 0.13]}
      />

      {/* Column shaft */}
      <EdgeBox
        position={[0, 0.015, 0]}
        size={[0.065, 0.335, 0.09]}
      />

      {/* Column capital */}
      <EdgeBox
        position={[0, 0.19, 0]}
        size={[0.10, 0.035, 0.13]}
      />

    </group>
  )
}

// ==========================================
// Temple
// ==========================================

function Temple() {
  return (
    <Billboard follow>

      <group
        scale={0.9}
        position={[0, -0.035, 0]}
      >

        {/* Three architectural steps */}
        <EdgeBox
          position={[0, -0.30, 0]}
          size={[0.86, 0.045, 0.32]}
        />

        <EdgeBox
          position={[0, -0.255, 0]}
          size={[0.79, 0.045, 0.28]}
        />

        <EdgeBox
          position={[0, -0.21, 0]}
          size={[0.72, 0.045, 0.24]}
        />

        {/* Four classical columns */}
        {[-0.27, -0.09, 0.09, 0.27].map((x) => (
          <Column key={x} x={x} />
        ))}

        {/* Upper architectural beam */}
        <EdgeBox
          position={[0, 0.22, 0]}
          size={[0.76, 0.035, 0.24]}
        />

        {/* Triangular pediment */}
        <TempleRoof />

      </group>

    </Billboard>
  )
}

// ==========================================
// Main Hologram Orbit Controller
// ==========================================

export default function VRHolograms({
  progressRef,
  isMobile,
}) {
  const orbitRef = useRef()
  const symbols = useRef([])
  const angle = useRef(0)
  const reveal = useRef(0)

  useFrame((_, delta) => {
    if (!orbitRef.current || document.hidden) return

    const dt = Math.min(delta, 0.05)
    const progress = progressRef?.current ?? 0

    // Scroll reveal
    const target = THREE.MathUtils.smoothstep(
      progress,
      0.30,
      0.55
    )

    reveal.current = THREE.MathUtils.damp(
      reveal.current,
      target,
      7,
      dt
    )

    orbitRef.current.visible =
      reveal.current > 0.005

    // Orbit speed
    angle.current += dt * 0.18

    // Orbit radius
    const radius = isMobile ? 1.5 : 1.85

    symbols.current.forEach((symbol, i) => {
      if (!symbol) return

      const a =
        angle.current +
        i * Math.PI * 2 / 3

      // Main elliptical orbit
      symbol.position.set(
        Math.cos(a) * radius,
        1.65 + Math.sin(a) * 0.15,
        Math.sin(a) * 1.1
      )

      // Smooth appearance
      symbol.scale.setScalar(
        reveal.current *
        (isMobile ? 0.65 : 0.85)
      )
    })
  })

  return (
    <group ref={orbitRef} visible={false}>

      {/* Science */}
      <group
        ref={(el) => {
          symbols.current[0] = el
        }}
      >
        <Atom />
      </group>

      {/* Geography */}
      <group
        ref={(el) => {
          symbols.current[1] = el
        }}
      >
        <Globe />
      </group>

      {/* History */}
      <group
        ref={(el) => {
          symbols.current[2] = el
        }}
      >
        <Temple />
      </group>

    </group>
  )
}