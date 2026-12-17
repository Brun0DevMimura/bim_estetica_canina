import { useRef, useMemo, useEffect, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { scrollState } from '../store/scrollState'

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false)
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])
  return isMobile
}

function ParallaxSoapBubbles({ isMobile }) {
  const groupRef = useRef()
  const { pointer } = useThree()

  // 10 crisp, glossy iridescent soap bubbles distributed across near, mid, and far Z-depth layers
  const bubbles = useMemo(() => {
    return Array.from({ length: 10 }, (_, i) => {
      const layer = i % 3
      const x = ((i * 2.35) % 8.4) - 4.2
      const y = ((i * 1.75) % 5.6) - 2.8
      const z = layer === 0 ? -2.2 : layer === 1 ? -0.6 : 1.1
      const size = layer === 0 ? 0.22 + (i % 3) * 0.08 : layer === 1 ? 0.18 + (i % 3) * 0.07 : 0.14 + (i % 3) * 0.05
      const parallaxStrength = layer === 0 ? 0.45 : layer === 1 ? 0.9 : 1.45
      return {
        x,
        y,
        z,
        size,
        parallaxStrength,
        speed: 0.55 + (i % 5) * 0.2,
        phase: i * 1.1,
      }
    })
  }, [])

  useFrame((state, delta) => {
    if (!groupRef.current) return
    const t = state.clock.getElapsedTime()
    const dt = Math.min(delta, 0.05)

    const mx = isMobile ? Math.sin(t * 0.4) * 0.3 : pointer.x
    const my = isMobile ? Math.cos(t * 0.35) * 0.2 : pointer.y
    const scrollLift = scrollState.overallProgress * 2.4

    groupRef.current.children.forEach((mesh, i) => {
      const b = bubbles[i]
      const targetX = b.x + mx * b.parallaxStrength + Math.cos(t * b.speed + b.phase) * 0.18
      const rawY = b.y + scrollLift * (0.4 + b.parallaxStrength * 0.35) + Math.sin(t * b.speed + b.phase) * 0.24
      const wrappedY = ((((rawY + 3.4) % 6.8) + 6.8) % 6.8) - 3.4
      const targetY = wrappedY + my * (b.parallaxStrength * 0.65)

      mesh.position.x = THREE.MathUtils.lerp(mesh.position.x, targetX, dt * 3.5)
      mesh.position.y = THREE.MathUtils.lerp(mesh.position.y, targetY, dt * 3.5)
      mesh.rotation.y = t * 0.3 + b.phase
    })
  })

  return (
    <group ref={groupRef}>
      {bubbles.map((b, i) => (
        <group key={i} position={[b.x, b.y, b.z]} scale={b.size}>
          <mesh>
            <sphereGeometry args={[1, 32, 32]} />
            <meshPhysicalMaterial
              color="#FFB8D4"
              emissive="#FF4D8D"
              emissiveIntensity={0.14}
              transparent
              opacity={0.44}
              depthWrite={false}
              roughness={0.04}
              metalness={0.18}
              iridescence={1}
              iridescenceIOR={1.33}
              iridescenceThicknessRange={[220, 620]}
              clearcoat={1}
              clearcoatRoughness={0.02}
            />
          </mesh>
          <mesh position={[-0.35, 0.38, 0.72]} scale={0.18}>
            <sphereGeometry args={[1, 16, 16]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={0.85} depthWrite={false} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export default function Scene3D() {
  const isMobile = useIsMobile()

  return (
    <div className="fixed inset-0 z-20 pointer-events-none" aria-hidden="true">
      <Canvas
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        camera={{ position: [0, 0, 5.4], fov: 36 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 7, 5]} intensity={1.4} />
        <spotLight position={[-6, 4, 3]} intensity={1.2} color="#FFF4E0" angle={0.5} penumbra={1} />

        <Environment resolution={256}>
          <group rotation={[-Math.PI / 3, 0, 1]}>
            <Lightformer form="rect" intensity={2.8} position={[0, 5, -9]} scale={[10, 10, 1]} color="#FFFFFF" />
            <Lightformer form="circle" intensity={2.6} position={[-6, 2, 2]} scale={[5, 5, 1]} color="#FF4D8D" />
            <Lightformer form="rect" intensity={2.2} position={[6, -1, 3]} scale={[6, 4, 1]} color="#FFB3CE" />
            <Lightformer form="ring" intensity={2.0} position={[0, -5, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[8, 8, 1]} color="#E8B86D" />
          </group>
        </Environment>

        <ParallaxSoapBubbles isMobile={isMobile} />
      </Canvas>
    </div>
  )
}
