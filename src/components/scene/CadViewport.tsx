import { useEffect, useMemo, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import {
  CameraControls,
  ContactShadows,
  GizmoHelper,
  GizmoViewport,
} from '@react-three/drei'
import * as THREE from 'three'
import CameraControlsImpl from 'camera-controls'
import { usePanelStore } from '../../store/usePanelStore'
import { ControlPanel3D } from './ControlPanel3D'

/**
 * Grilla radial de puntos sutiles sobre el piso (idéntica al estilo Madera.app).
 */
function DottedFloorGrid() {
  const geometry = useMemo(() => {
    const positions: number[] = []
    const spacing = 0.14
    const maxRadius = 1.65
    const steps = Math.ceil(maxRadius / spacing)

    for (let ix = -steps; ix <= steps; ix++) {
      for (let iz = -steps; iz <= steps; iz++) {
        const x = ix * spacing
        const z = iz * spacing
        if (Math.hypot(x, z) <= maxRadius) {
          positions.push(x, 0.002, z)
        }
      }
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    return geo
  }, [])

  return (
    <points geometry={geometry}>
      <pointsMaterial color="#b8b5b0" size={0.014} sizeAttenuation transparent opacity={0.55} />
    </points>
  )
}

function SceneCamera() {
  const controlsRef = useRef<CameraControlsImpl>(null)
  const cameraLocked = usePanelStore((s) => s.cameraLocked)
  const cameraCenterNonce = usePanelStore((s) => s.cameraCenterNonce)
  const zoomRequest = usePanelStore((s) => s.zoomRequest)

  // Centra la cámara en el centro del tablero al iniciar (sin animación) y al pulsar Centrar (con animación)
  useEffect(() => {
    if (!controlsRef.current) return
    controlsRef.current.setLookAt(
      0.55,
      0.58,
      1.52,
      0,
      0.39,
      0,
      cameraCenterNonce > 0
    )
  }, [cameraCenterNonce])

  // Estilo Blender: mantener Ctrl + arrastrar mueve la cámara (pan/truck en el espacio 3D)
  useEffect(() => {
    const setPanMode = (isPanning: boolean) => {
      const controls = controlsRef.current
      if (!controls) return
      controls.mouseButtons.left = isPanning
        ? CameraControlsImpl.ACTION.TRUCK
        : CameraControlsImpl.ACTION.ROTATE
      controls.touches.one = isPanning
        ? CameraControlsImpl.ACTION.TOUCH_TRUCK
        : CameraControlsImpl.ACTION.TOUCH_ROTATE
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Control') setPanMode(true)
    }
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Control') setPanMode(false)
    }
    const onBlur = () => setPanMode(false)

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
    }
  }, [])

  useEffect(() => {
    if (!controlsRef.current || zoomRequest.nonce === 0) return
    controlsRef.current.dolly(zoomRequest.delta, true)
  }, [zoomRequest])

  return (
    <CameraControls
      ref={controlsRef}
      makeDefault
      enabled={!cameraLocked}
      minDistance={0.65}
      maxDistance={4.2}
      maxPolarAngle={Math.PI / 2 - 0.03}
    />
  )
}

/**
 * Viewport 3D con estética Madera.app: fondo gris carbón mate (#4a4846)
 * y piso de puntos radiales sin líneas invasivas.
 */
export function CadViewport() {
  const selectComponent = usePanelStore((s) => s.selectComponent)

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [0.55, 0.56, 1.52], fov: 40 }}
      onPointerMissed={() => selectComponent(null)}
      className="h-full w-full"
    >
      <color attach="background" args={['#4a4846']} />

      {/* Iluminación suave de estudio */}
      <hemisphereLight args={['#ffffff', '#3a3836', 1.1]} />
      <directionalLight
        position={[2.8, 4.5, 3.2]}
        intensity={1.35}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-2.5, 2.2, -1.8]} intensity={0.45} color="#f5f5f4" />

      <DottedFloorGrid />

      <ContactShadows
        position={[0, 0.001, 0]}
        opacity={0.4}
        scale={3.2}
        blur={2.2}
        far={1.2}
        color="#1c1917"
      />

      <ControlPanel3D />
      <SceneCamera />

      {/* Gizmo circular oscuro en esquina inferior derecha */}
      <GizmoHelper alignment="bottom-right" margin={[48, 48]}>
        <GizmoViewport
          axisColors={['#ef4444', '#22c55e', '#3b82f6']}
          labelColor="#fafaf9"
        />
      </GizmoHelper>
    </Canvas>
  )
}
