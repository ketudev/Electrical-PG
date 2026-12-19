import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Edges, RoundedBox, Text } from '@react-three/drei'
import * as THREE from 'three'
import { usePanelStore, type ComponentId } from '../../store/usePanelStore'

function SelectionHighlight({
  id,
  size,
}: {
  id: ComponentId
  size: [number, number, number]
}) {
  const selectedId = usePanelStore((s) => s.selectedId)
  if (selectedId !== id) return null

  return (
    <mesh>
      <boxGeometry args={[size[0] + 0.012, size[1] + 0.012, size[2] + 0.012]} />
      <meshBasicMaterial color="#38bdf8" wireframe transparent opacity={0.85} />
    </mesh>
  )
}

/**
 * Disyuntor Termomagnético Q1 (1P+N) sobre riel DIN.
 * Clic izquierdo: abre/cierra el disyuntor y selecciona el componente.
 */
export function BreakerQ1({ position }: { position: [number, number, number] }) {
  const breakerClosed = usePanelStore((s) => s.breakerClosed)
  const toggleBreaker = usePanelStore((s) => s.toggleBreaker)
  const selectComponent = usePanelStore((s) => s.selectComponent)
  const leverRef = useRef<THREE.Group>(null)

  useFrame((_, delta) => {
    if (!leverRef.current) return
    const targetRot = breakerClosed ? -0.45 : 0.55
    leverRef.current.rotation.x = THREE.MathUtils.lerp(
      leverRef.current.rotation.x,
      targetRot,
      Math.min(1, delta * 14)
    )
  })

  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation()
        selectComponent('Q1')
        toggleBreaker()
      }}
      onPointerOver={() => (document.body.style.cursor = 'pointer')}
      onPointerOut={() => (document.body.style.cursor = 'auto')}
    >
      {/* Cuerpo plástico del disyuntor */}
      <RoundedBox args={[0.072, 0.145, 0.08]} radius={0.005} castShadow receiveShadow>
        <meshStandardMaterial color="#f8fafc" roughness={0.4} />
        <Edges threshold={15} color="#94a3b8" />
      </RoundedBox>

      {/* Franja superior de identificación */}
      <mesh position={[0, 0.052, 0.041]}>
        <planeGeometry args={[0.064, 0.022]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <Text position={[0, 0.052, 0.042]} fontSize={0.014} color="#f8fafc" anchorX="center">
        Q1 16A
      </Text>

      {/* Indicador de estado ON / OFF */}
      <mesh position={[0, 0.026, 0.041]}>
        <planeGeometry args={[0.022, 0.012]} />
        <meshStandardMaterial
          color={breakerClosed ? '#ef4444' : '#22c55e'}
          emissive={breakerClosed ? '#ef4444' : '#22c55e'}
          emissiveIntensity={0.4}
        />
      </mesh>

      {/* Palanca basculante */}
      <group ref={leverRef} position={[0, 0.002, 0.038]}>
        <RoundedBox args={[0.048, 0.014, 0.03]} position={[0, 0, 0.012]} radius={0.003} castShadow>
          <meshStandardMaterial color="#0f172a" roughness={0.35} />
        </RoundedBox>
      </group>

      {/* Bornes de tornillo superiores e inferiores */}
      {[-0.018, 0.018].map((x, idx) => (
        <group key={idx}>
          <mesh position={[x, 0.068, 0.012]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.007, 0.007, 0.012, 12]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh position={[x, -0.068, 0.012]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.007, 0.007, 0.012, 12]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.25} />
          </mesh>
        </group>
      ))}

      <SelectionHighlight id="Q1" size={[0.072, 0.145, 0.08]} />
    </group>
  )
}

/**
 * Contactor Electromagnético KM1 sobre riel DIN.
 * Cuando se energiza la bobina, el núcleo indicador se retrae hacia adentro.
 */
export function ContactorKM1({ position }: { position: [number, number, number] }) {
  const contactorEnergized = usePanelStore((s) => s.contactorEnergized)
  const selectComponent = usePanelStore((s) => s.selectComponent)
  const plungerRef = useRef<THREE.Mesh>(null)

  useFrame((_, delta) => {
    if (!plungerRef.current) return
    const targetZ = contactorEnergized ? 0.044 : 0.056
    plungerRef.current.position.z = THREE.MathUtils.lerp(
      plungerRef.current.position.z,
      targetZ,
      Math.min(1, delta * 18)
    )
  })

  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation()
        selectComponent('KM1')
      }}
      onPointerOver={() => (document.body.style.cursor = 'pointer')}
      onPointerOut={() => (document.body.style.cursor = 'auto')}
    >
      {/* Cuerpo principal */}
      <RoundedBox args={[0.105, 0.155, 0.095]} radius={0.006} castShadow receiveShadow>
        <meshStandardMaterial color="#334155" roughness={0.45} />
        <Edges threshold={15} color="#1e293b" />
      </RoundedBox>

      {/* Carátula frontal */}
      <RoundedBox
        args={[0.092, 0.08, 0.014]}
        position={[0, 0, 0.046]}
        radius={0.003}
        castShadow
      >
        <meshStandardMaterial color="#f8fafc" roughness={0.35} />
        <Edges threshold={15} color="#94a3b8" />
      </RoundedBox>

      <Text position={[0, 0.025, 0.054]} fontSize={0.015} color="#0f172a" anchorX="center">
        KM1
      </Text>

      {/* Indicador mecánico móvil (se hunde al energizar la bobina) */}
      <mesh ref={plungerRef} position={[0, -0.008, 0.056]} castShadow>
        <boxGeometry args={[0.036, 0.022, 0.016]} />
        <meshStandardMaterial
          color={contactorEnergized ? '#22c55e' : '#0f172a'}
          emissive={contactorEnergized ? '#16a34a' : '#000000'}
          emissiveIntensity={0.45}
        />
      </mesh>

      {/* Bornes de fuerza y bobina */}
      {[-0.032, 0, 0.032].map((x, idx) => (
        <group key={idx}>
          <mesh position={[x, 0.072, 0.015]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.007, 0.007, 0.014, 12]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[x, -0.072, 0.015]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.007, 0.007, 0.014, 12]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      ))}

      <SelectionHighlight id="KM1" size={[0.105, 0.155, 0.095]} />
    </group>
  )
}

/**
 * Pulsador industrial de puerta (S0 Paro / S1 Marcha)
 */
export function PushButton3D({
  id,
  label,
  color,
  position,
  pressed,
  onPress,
  onRelease,
}: {
  id: ComponentId
  label: string
  color: string
  position: [number, number, number]
  pressed: boolean
  onPress: () => void
  onRelease: () => void
}) {
  const selectComponent = usePanelStore((s) => s.selectComponent)
  const capRef = useRef<THREE.Mesh>(null)

  useFrame((_, delta) => {
    if (!capRef.current) return
    const targetZ = pressed ? 0.01 : 0.022
    capRef.current.position.z = THREE.MathUtils.lerp(
      capRef.current.position.z,
      targetZ,
      Math.min(1, delta * 22)
    )
  })

  return (
    <group
      position={position}
      onPointerDown={(e) => {
        e.stopPropagation()
        selectComponent(id)
        onPress()
      }}
      onPointerUp={(e) => {
        e.stopPropagation()
        onRelease()
      }}
      onPointerLeave={() => {
        if (pressed) onRelease()
      }}
      onPointerOver={() => (document.body.style.cursor = 'pointer')}
      onPointerOut={() => (document.body.style.cursor = 'auto')}
    >
      {/* Bisel metálico */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.024, 0.026, 0.012, 24]} />
        <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.35} />
      </mesh>

      {/* Botón móvil */}
      <mesh ref={capRef} position={[0, 0, 0.022]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.017, 0.017, 0.018, 24]} />
        <meshStandardMaterial color={color} roughness={0.3} />
      </mesh>

      {/* Etiqueta */}
      <Text position={[0, -0.04, 0.006]} fontSize={0.016} color="#0f172a" anchorX="center">
        {label}
      </Text>

      <SelectionHighlight id={id} size={[0.056, 0.056, 0.045]} />
    </group>
  )
}

/**
 * Luz Piloto LED montada en puerta (H1 Verde / H2 Roja)
 */
export function PilotLight3D({
  id,
  label,
  color,
  lit,
  position,
}: {
  id: ComponentId
  label: string
  color: string
  lit: boolean
  position: [number, number, number]
}) {
  const selectComponent = usePanelStore((s) => s.selectComponent)

  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation()
        selectComponent(id)
      }}
      onPointerOver={() => (document.body.style.cursor = 'pointer')}
      onPointerOut={() => (document.body.style.cursor = 'auto')}
    >
      {/* Aro base */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.021, 0.023, 0.01, 24]} />
        <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.35} />
      </mesh>

      {/* Lente luminoso */}
      <mesh position={[0, 0, 0.012]}>
        <sphereGeometry args={[0.016, 20, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial
          color={color}
          roughness={0.2}
          emissive={lit ? color : '#000000'}
          emissiveIntensity={lit ? 1.8 : 0}
        />
      </mesh>

      <Text position={[0, -0.036, 0.006]} fontSize={0.015} color="#0f172a" anchorX="center">
        {label}
      </Text>

      <SelectionHighlight id={id} size={[0.05, 0.05, 0.035]} />
    </group>
  )
}
