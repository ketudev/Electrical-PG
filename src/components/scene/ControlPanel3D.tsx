import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Edges, RoundedBox, Text } from '@react-three/drei'
import * as THREE from 'three'
import { usePanelStore } from '../../store/usePanelStore'
import {
  BreakerQ1,
  ContactorKM1,
  PilotLight3D,
  PushButton3D,
} from './DinComponents'
import { WireBundle } from './WireBundle'

/**
 * Gabinete metálico industrial RAL 7035 con bordes CAD definidos,
 * bisagras, burlete perimetral, placa de montaje, riel DIN y puerta abatible.
 */
export function ControlPanel3D() {
  const doorOpen = usePanelStore((s) => s.doorOpen)
  const gridPowered = usePanelStore((s) => s.gridPowered)
  const breakerClosed = usePanelStore((s) => s.breakerClosed)
  const contactorEnergized = usePanelStore((s) => s.contactorEnergized)
  const startPressed = usePanelStore((s) => s.startPressed)
  const stopPressed = usePanelStore((s) => s.stopPressed)
  const pressStart = usePanelStore((s) => s.pressStart)
  const releaseStart = usePanelStore((s) => s.releaseStart)
  const pressStop = usePanelStore((s) => s.pressStop)
  const releaseStop = usePanelStore((s) => s.releaseStop)

  const doorPivotRef = useRef<THREE.Group>(null)

  useFrame((_, delta) => {
    if (!doorPivotRef.current) return
    const targetRotY = doorOpen ? -Math.PI * 0.62 : 0
    doorPivotRef.current.rotation.y = THREE.MathUtils.lerp(
      doorPivotRef.current.rotation.y,
      targetRotY,
      Math.min(1, delta * 8)
    )
  })

  const busEnergized = gridPowered && breakerClosed
  const h1Lit = busEnergized && contactorEnergized
  const h2Lit = busEnergized && !contactorEnergized

  const w = 0.62
  const h = 0.78
  const d = 0.24
  const wall = 0.014

  const cabinetColor = '#d8dee6'
  const edgeColor = '#94a3b8'

  return (
    <group position={[0, h / 2, 0]}>
      {/* Pared trasera del gabinete */}
      <mesh position={[0, 0, -d / 2 + wall / 2]} castShadow receiveShadow>
        <boxGeometry args={[w, h, wall]} />
        <meshStandardMaterial color={cabinetColor} metalness={0.2} roughness={0.55} />
        <Edges threshold={15} color={edgeColor} />
      </mesh>

      {/* Paredes laterales, techo y piso */}
      <mesh position={[-w / 2 + wall / 2, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[wall, h, d]} />
        <meshStandardMaterial color={cabinetColor} metalness={0.2} roughness={0.55} />
        <Edges threshold={15} color={edgeColor} />
      </mesh>
      <mesh position={[w / 2 - wall / 2, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[wall, h, d]} />
        <meshStandardMaterial color={cabinetColor} metalness={0.2} roughness={0.55} />
        <Edges threshold={15} color={edgeColor} />
      </mesh>
      <mesh position={[0, h / 2 - wall / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, wall, d]} />
        <meshStandardMaterial color={cabinetColor} metalness={0.2} roughness={0.55} />
        <Edges threshold={15} color={edgeColor} />
      </mesh>
      <mesh position={[0, -h / 2 + wall / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, wall, d]} />
        <meshStandardMaterial color={cabinetColor} metalness={0.2} roughness={0.55} />
        <Edges threshold={15} color={edgeColor} />
      </mesh>

      {/* Bisagras laterales izquierdas */}
      {[-0.24, 0.24].map((y, idx) => (
        <mesh key={idx} position={[-w / 2 - 0.004, y, d / 2 - 0.006]} castShadow>
          <cylinderGeometry args={[0.007, 0.007, 0.042, 12]} />
          <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.35} />
        </mesh>
      ))}

      {/* Placa de montaje interior (naranja industrial clásico) */}
      <mesh position={[0, 0, -d / 2 + 0.028]} receiveShadow>
        <boxGeometry args={[w - 0.07, h - 0.07, 0.008]} />
        <meshStandardMaterial color="#ea580c" metalness={0.15} roughness={0.5} />
        <Edges threshold={15} color="#9a3412" />
      </mesh>

      {/* Canaletas ranuradas (Ductos de cableado) */}
      <mesh position={[0, 0.21, -d / 2 + 0.052]} castShadow>
        <boxGeometry args={[0.48, 0.036, 0.04]} />
        <meshStandardMaterial color="#64748b" roughness={0.55} />
        <Edges threshold={15} color="#334155" />
      </mesh>
      <mesh position={[0, -0.17, -d / 2 + 0.052]} castShadow>
        <boxGeometry args={[0.48, 0.036, 0.04]} />
        <meshStandardMaterial color="#64748b" roughness={0.55} />
        <Edges threshold={15} color="#334155" />
      </mesh>
      <mesh position={[-0.24, 0.02, -d / 2 + 0.052]} castShadow>
        <boxGeometry args={[0.036, 0.42, 0.04]} />
        <meshStandardMaterial color="#64748b" roughness={0.55} />
        <Edges threshold={15} color="#334155" />
      </mesh>

      {/* Riel DIN 35mm principal */}
      <mesh position={[0, 0.03, -d / 2 + 0.04]} castShadow>
        <boxGeometry args={[0.44, 0.035, 0.012]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.75} roughness={0.25} />
        <Edges threshold={15} color="#64748b" />
      </mesh>

      {/* Riel DIN inferior para borneras */}
      <mesh position={[0, -0.27, -d / 2 + 0.04]} castShadow>
        <boxGeometry args={[0.36, 0.035, 0.012]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.75} roughness={0.25} />
        <Edges threshold={15} color="#64748b" />
      </mesh>

      {/* Borneras de salida inferiores */}
      {[-0.08, -0.04, 0, 0.04, 0.08, 0.16].map((x, idx) => (
        <mesh key={idx} position={[x, -0.27, -d / 2 + 0.065]} castShadow>
          <boxGeometry args={[0.016, 0.048, 0.04]} />
          <meshStandardMaterial
            color={idx === 5 ? '#16a34a' : '#cbd5e1'}
            roughness={0.45}
          />
          <Edges threshold={15} color="#475569" />
        </mesh>
      ))}

      {/* Componentes sobre el Riel DIN principal */}
      <BreakerQ1 position={[-0.15, 0.03, -d / 2 + 0.085]} />
      <ContactorKM1 position={[0.055, 0.03, -d / 2 + 0.092]} />

      {/* Cableado 3D */}
      <group position={[0, 0, -d / 2 + 0.04]}>
        <WireBundle />
      </group>

      {/* Puerta abatible (pivote en el borde izquierdo) */}
      <group ref={doorPivotRef} position={[-w / 2, 0, d / 2]}>
        {/* Hoja de la puerta */}
        <RoundedBox
          args={[w, h, 0.016]}
          position={[w / 2, 0, 0]}
          radius={0.004}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#e2e8f0" metalness={0.18} roughness={0.48} />
          <Edges threshold={15} color={edgeColor} />
        </RoundedBox>

        {/* Burlete de goma interior */}
        <mesh position={[w / 2, 0, -0.009]}>
          <boxGeometry args={[w - 0.04, h - 0.04, 0.004]} />
          <meshStandardMaterial color="#1e293b" roughness={0.85} />
        </mesh>

        {/* Manilla / cerradura cuarto de vuelta derecha */}
        <mesh position={[w - 0.045, 0, 0.016]} castShadow>
          <boxGeometry args={[0.022, 0.086, 0.016]} />
          <meshStandardMaterial color="#0f172a" roughness={0.35} />
          <Edges threshold={15} color="#475569" />
        </mesh>

        {/* Placa identificatoria superior */}
        <mesh position={[w / 2, h / 2 - 0.07, 0.009]}>
          <planeGeometry args={[0.34, 0.046]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <Text
          position={[w / 2, h / 2 - 0.07, 0.011]}
          fontSize={0.019}
          color="#f8fafc"
          anchorX="center"
        >
          TABLERO DE CONTROL TD-01
        </Text>

        {/* Luces piloto en puerta */}
        <PilotLight3D
          id="H1"
          label="H1 MARCHA"
          color="#16a34a"
          lit={h1Lit}
          position={[w / 2 - 0.08, 0.14, 0.01]}
        />
        <PilotLight3D
          id="H2"
          label="H2 DETENIDO"
          color="#dc2626"
          lit={h2Lit}
          position={[w / 2 + 0.08, 0.14, 0.01]}
        />

        {/* Pulsadores en puerta */}
        <PushButton3D
          id="S1"
          label="S1 MARCHA"
          color="#16a34a"
          position={[w / 2 - 0.08, -0.02, 0.01]}
          pressed={startPressed}
          onPress={pressStart}
          onRelease={releaseStart}
        />
        <PushButton3D
          id="S0"
          label="S0 PARO"
          color="#dc2626"
          position={[w / 2 + 0.08, -0.02, 0.01]}
          pressed={stopPressed}
          onPress={pressStop}
          onRelease={releaseStop}
        />
      </group>
    </group>
  )
}
