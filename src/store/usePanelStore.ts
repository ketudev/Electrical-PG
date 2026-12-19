import { create } from 'zustand'

export type ComponentId = 'Q1' | 'KM1' | 'S0' | 'S1' | 'H1' | 'H2'

export interface ComponentInfo {
  id: ComponentId
  name: string
  category: 'Protección' | 'Maniobra' | 'Comando' | 'Señalización'
  description: string
  terminals: string[]
  ricRef: string
}

export const PANEL_COMPONENTS: Record<ComponentId, ComponentInfo> = {
  Q1: {
    id: 'Q1',
    name: 'Disyuntor Termomagnético 1P+N',
    category: 'Protección',
    description: 'Protección general del circuito de comando 220 VAC.',
    terminals: ['1 (L-In)', '2 (L-Out)', 'N-In', 'N-Out'],
    ricRef: 'RIC N°02 — Tableros Eléctricos / Protecciones',
  },
  KM1: {
    id: 'KM1',
    name: 'Contactor Electromagnético',
    category: 'Maniobra',
    description:
      'Bobina A1-A2 (220V). Incluye contacto auxiliar NA (13-14) para auto-retención.',
    terminals: ['A1', 'A2', '13 (NA)', '14 (NA)', 'L1-T1', 'L2-T2', 'L3-T3'],
    ricRef: 'RIC N°02 / RIC N°07 — Equipos de Maniobra',
  },
  S0: {
    id: 'S0',
    name: 'Pulsador de Paro (NC)',
    category: 'Comando',
    description:
      'Contacto Normalmente Cerrado (11-12). Al presionarlo interrumpe la retención de KM1.',
    terminals: ['11 (NC)', '12 (NC)'],
    ricRef: 'RIC N°02 — Dispositivos de Paro de Emergencia / Comando',
  },
  S1: {
    id: 'S1',
    name: 'Pulsador de Marcha (NA)',
    category: 'Comando',
    description:
      'Contacto Normalmente Abierto (23-24). Energiza la bobina A1 de KM1 al pulsar.',
    terminals: ['23 (NA)', '24 (NA)'],
    ricRef: 'RIC N°02 — Comando Local',
  },
  H1: {
    id: 'H1',
    name: 'Luz Piloto Verde (En Marcha)',
    category: 'Señalización',
    description: 'Indica que el contactor KM1 está energizado y retenido.',
    terminals: ['X1', 'X2'],
    ricRef: 'RIC N°02 — Código de Colores y Señalización',
  },
  H2: {
    id: 'H2',
    name: 'Luz Piloto Roja (Detenido / Energía)',
    category: 'Señalización',
    description: 'Indica tablero energizado en espera (KM1 desenergizado).',
    terminals: ['X1', 'X2'],
    ricRef: 'RIC N°02 — Código de Colores y Señalización',
  },
}

interface PanelState {
  // Estado eléctrico
  gridPowered: boolean
  breakerClosed: boolean
  stopPressed: boolean
  startPressed: boolean
  contactorEnergized: boolean

  // Estado 3D / UI
  doorOpen: boolean
  cameraLocked: boolean
  cameraCenterNonce: number
  zoomRequest: { delta: number; nonce: number }
  showWires: boolean
  selectedId: ComponentId | null

  // Acciones eléctricas
  toggleGridPower: () => void
  toggleBreaker: () => void
  pressStart: () => void
  releaseStart: () => void
  pressStop: () => void
  releaseStop: () => void
  resetCircuit: () => void

  // Acciones de escena/UI
  toggleDoor: () => void
  toggleCameraLock: () => void
  centerCamera: () => void
  zoomIn: () => void
  zoomOut: () => void
  toggleWires: () => void
  selectComponent: (id: ComponentId | null) => void
}

/**
 * Recalcula el estado del circuito de control (lógica pura desacoplada del 3D):
 * Bus energizado = Red activa && Q1 cerrado
 * Bobina KM1 = Bus energizado && !Paro(S0) && (Marcha(S1) || Auto-retención KM1)
 */
function evaluateCircuit(
  gridPowered: boolean,
  breakerClosed: boolean,
  stopPressed: boolean,
  startPressed: boolean,
  prevContactor: boolean
): boolean {
  const busEnergized = gridPowered && breakerClosed
  if (!busEnergized || stopPressed) {
    return false
  }
  return startPressed || prevContactor
}

export const usePanelStore = create<PanelState>((set) => ({
  gridPowered: true,
  breakerClosed: false,
  stopPressed: false,
  startPressed: false,
  contactorEnergized: false,

  doorOpen: true,
  cameraLocked: false,
  cameraCenterNonce: 0,
  zoomRequest: { delta: 0, nonce: 0 },
  showWires: true,
  selectedId: 'KM1',

  toggleGridPower: () =>
    set((state) => {
      const gridPowered = !state.gridPowered
      const contactorEnergized = evaluateCircuit(
        gridPowered,
        state.breakerClosed,
        state.stopPressed,
        state.startPressed,
        state.contactorEnergized
      )
      return { gridPowered, contactorEnergized }
    }),

  toggleBreaker: () =>
    set((state) => {
      const breakerClosed = !state.breakerClosed
      const contactorEnergized = evaluateCircuit(
        state.gridPowered,
        breakerClosed,
        state.stopPressed,
        state.startPressed,
        state.contactorEnergized
      )
      return { breakerClosed, contactorEnergized }
    }),

  pressStart: () =>
    set((state) => {
      const startPressed = true
      const contactorEnergized = evaluateCircuit(
        state.gridPowered,
        state.breakerClosed,
        state.stopPressed,
        startPressed,
        state.contactorEnergized
      )
      return { startPressed, contactorEnergized }
    }),

  releaseStart: () =>
    set((state) => {
      const startPressed = false
      const contactorEnergized = evaluateCircuit(
        state.gridPowered,
        state.breakerClosed,
        state.stopPressed,
        startPressed,
        state.contactorEnergized
      )
      return { startPressed, contactorEnergized }
    }),

  pressStop: () =>
    set((state) => {
      const stopPressed = true
      const contactorEnergized = evaluateCircuit(
        state.gridPowered,
        state.breakerClosed,
        stopPressed,
        state.startPressed,
        state.contactorEnergized
      )
      return { stopPressed, contactorEnergized }
    }),

  releaseStop: () =>
    set((state) => {
      const stopPressed = false
      const contactorEnergized = evaluateCircuit(
        state.gridPowered,
        state.breakerClosed,
        stopPressed,
        state.startPressed,
        state.contactorEnergized
      )
      return { stopPressed, contactorEnergized }
    }),

  resetCircuit: () =>
    set({
      gridPowered: true,
      breakerClosed: false,
      stopPressed: false,
      startPressed: false,
      contactorEnergized: false,
    }),

  toggleDoor: () => set((state) => ({ doorOpen: !state.doorOpen })),
  toggleCameraLock: () =>
    set((state) => ({ cameraLocked: !state.cameraLocked })),
  centerCamera: () =>
    set((state) => ({ cameraCenterNonce: state.cameraCenterNonce + 1 })),
  zoomIn: () =>
    set((state) => ({
      zoomRequest: { delta: 0.35, nonce: state.zoomRequest.nonce + 1 },
    })),
  zoomOut: () =>
    set((state) => ({
      zoomRequest: { delta: -0.35, nonce: state.zoomRequest.nonce + 1 },
    })),
  toggleWires: () => set((state) => ({ showWires: !state.showWires })),
  selectComponent: (id) => set({ selectedId: id }),
}))
