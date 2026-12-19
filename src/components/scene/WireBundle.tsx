import { useMemo } from 'react'
import * as THREE from 'three'
import { usePanelStore } from '../../store/usePanelStore'

interface WireProps {
  points: [number, number, number][]
  color: string
  energized?: boolean
  radius?: number
}

function WireTube({ points, color, energized = false, radius = 0.0045 }: WireProps) {
  const geometry = useMemo(() => {
    const vectors = points.map((p) => new THREE.Vector3(...p))
    const curve = new THREE.CatmullRomCurve3(vectors, false, 'catmullrom', 0.15)
    return new THREE.TubeGeometry(curve, 28, radius, 8, false)
  }, [points, radius])

  return (
    <mesh geometry={geometry} castShadow>
      <meshStandardMaterial
        color={color}
        roughness={0.35}
        metalness={0.15}
        emissive={energized ? color : '#000000'}
        emissiveIntensity={energized ? 0.55 : 0}
      />
    </mesh>
  )
}

/**
 * Cables internos del tablero (en el plano de montaje y canaletas ranuradas).
 * Cambian su brillo emisivo cuando el tramo está energizado.
 */
export function WireBundle() {
  const showWires = usePanelStore((s) => s.showWires)
  const gridPowered = usePanelStore((s) => s.gridPowered)
  const breakerClosed = usePanelStore((s) => s.breakerClosed)
  const contactorEnergized = usePanelStore((s) => s.contactorEnergized)

  if (!showWires) return null

  const busEnergized = gridPowered && breakerClosed

  return (
    <group>
      {/* Entrada de alimentación L1 -> Q1 (superior) */}
      <WireTube
        points={[
          [-0.24, -0.34, 0.045],
          [-0.24, -0.22, 0.045],
          [-0.24, 0.18, 0.045],
          [-0.17, 0.18, 0.045],
          [-0.17, 0.11, 0.07],
        ]}
        color="#ef4444"
        energized={gridPowered}
      />

      {/* Entrada Neutro -> Q1 (superior) */}
      <WireTube
        points={[
          [-0.21, -0.34, 0.045],
          [-0.21, -0.22, 0.045],
          [-0.21, 0.2, 0.045],
          [-0.13, 0.2, 0.045],
          [-0.13, 0.11, 0.07],
        ]}
        color="#3b82f6"
        energized={gridPowered}
      />

      {/* Salida Q1 (inferior) -> Bornera de fuerza KM1 (L1) */}
      <WireTube
        points={[
          [-0.17, -0.05, 0.07],
          [-0.17, -0.14, 0.045],
          [0.02, -0.14, 0.045],
          [0.02, 0.16, 0.045],
          [0.04, 0.16, 0.075],
          [0.04, 0.11, 0.075],
        ]}
        color="#f97316"
        energized={busEnergized}
      />

      {/* Salida Q1 Neutro -> Bobina A2 de KM1 */}
      <WireTube
        points={[
          [-0.13, -0.05, 0.07],
          [-0.13, -0.16, 0.045],
          [0.11, -0.16, 0.045],
          [0.11, -0.06, 0.075],
        ]}
        color="#3b82f6"
        energized={busEnergized}
      />

      {/* Retorno de comando -> Bobina A1 de KM1 */}
      <WireTube
        points={[
          [-0.25, -0.19, 0.05],
          [0.07, -0.19, 0.05],
          [0.07, 0.15, 0.05],
          [0.07, 0.11, 0.075],
        ]}
        color="#eab308"
        energized={contactorEnergized}
      />

      {/* Salida de potencia KM1 -> Borneras inferiores */}
      <WireTube
        points={[
          [0.04, -0.06, 0.075],
          [0.04, -0.12, 0.05],
          [0.16, -0.12, 0.05],
          [0.16, -0.25, 0.065],
        ]}
        color="#22c55e"
        energized={contactorEnergized}
      />
    </group>
  )
}
