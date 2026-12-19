import { useState } from 'react'
import {
  ArrowLeft,
  Box,
  Cable,
  Crosshair,
  DoorOpen,
  ListChecks,
  Lock,
  Power,
  RotateCcw,
  ShieldCheck,
  Unlock,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import {
  PANEL_COMPONENTS,
  usePanelStore,
  type ComponentId,
} from '../../store/usePanelStore'

const COMPONENT_ORDER: ComponentId[] = ['Q1', 'KM1', 'S1', 'S0', 'H1', 'H2']

const CATEGORY_DOT: Record<string, string> = {
  Protección: 'bg-red-500',
  Maniobra: 'bg-amber-400',
  Comando: 'bg-sky-400',
  Señalización: 'bg-emerald-400',
}

interface CadHudProps {
  onBackToMenu: () => void
}

/**
 * HUD ultra-minimalista estilo Madera.app:
 * Píldoras oscuras flotantes en las esquinas, dejando libre el 90% del canvas 3D.
 */
export function CadHud({ onBackToMenu }: CadHudProps) {
  const [viewMode, setViewMode] = useState<'3d' | 'bom'>('3d')

  const {
    gridPowered,
    breakerClosed,
    contactorEnergized,
    doorOpen,
    cameraLocked,
    showWires,
    selectedId,
    toggleGridPower,
    toggleBreaker,
    pressStart,
    releaseStart,
    pressStop,
    releaseStop,
    resetCircuit,
    toggleDoor,
    toggleCameraLock,
    centerCamera,
    zoomIn,
    zoomOut,
    toggleWires,
    selectComponent,
  } = usePanelStore()

  const busEnergized = gridPowered && breakerClosed
  const selectedInfo = selectedId ? PANEL_COMPONENTS[selectedId] : null

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-4 text-stone-100">
      {/* Barra superior minimalista */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        {/* Izquierda: Volver + Título del tablero */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            onClick={onBackToMenu}
            title="Volver al menú"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#1c1b1a]/90 text-stone-200 backdrop-blur-md transition hover:bg-[#2a2826]"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-[#1c1b1a]/90 px-4 py-2 text-xs font-medium text-stone-100 backdrop-blur-md">
            <span
              className={`h-2 w-2 rounded-full ${
                contactorEnergized
                  ? 'bg-emerald-400'
                  : busEnergized
                    ? 'bg-amber-400'
                    : 'bg-stone-500'
              }`}
            />
            <span>Tablero TD-01</span>
          </div>
        </div>

        {/* Derecha: Píldoras de vista, escena, zoom y acción */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          {/* Píldora 1: Modo 3D / Listado + Puerta / Cables / Cámara */}
          <div className="flex items-center gap-0.5 rounded-full border border-white/10 bg-[#1c1b1a]/90 p-1 backdrop-blur-md">
            <button
              onClick={() => setViewMode('3d')}
              title="Vista 3D"
              className={`flex h-7 w-7 items-center justify-center rounded-full transition ${
                viewMode === '3d'
                  ? 'bg-stone-100 text-stone-900'
                  : 'text-stone-300 hover:bg-white/10'
              }`}
            >
              <Box className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setViewMode('bom')}
              title="Listado de componentes y bornes"
              className={`flex h-7 w-7 items-center justify-center rounded-full transition ${
                viewMode === 'bom'
                  ? 'bg-stone-100 text-stone-900'
                  : 'text-stone-300 hover:bg-white/10'
              }`}
            >
              <ListChecks className="h-3.5 w-3.5" />
            </button>

            <div className="mx-1 h-3.5 w-px bg-white/10" />

            <button
              onClick={toggleDoor}
              title={doorOpen ? 'Cerrar puerta' : 'Abrir puerta'}
              className={`flex h-7 w-7 items-center justify-center rounded-full transition ${
                doorOpen
                  ? 'bg-amber-400/20 text-amber-300'
                  : 'text-stone-300 hover:bg-white/10'
              }`}
            >
              <DoorOpen className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={toggleWires}
              title="Mostrar/ocultar cables"
              className={`flex h-7 w-7 items-center justify-center rounded-full transition ${
                showWires
                  ? 'bg-emerald-400/20 text-emerald-300'
                  : 'text-stone-400 hover:bg-white/10'
              }`}
            >
              <Cable className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={toggleCameraLock}
              title={
                cameraLocked
                  ? 'Cámara bloqueada en esta posición (clic para desbloquear)'
                  : 'Bloquear cámara en la posición actual'
              }
              className={`flex h-7 w-7 items-center justify-center rounded-full transition ${
                cameraLocked
                  ? 'bg-amber-400 text-stone-950'
                  : 'text-stone-300 hover:bg-white/10'
              }`}
            >
              {cameraLocked ? (
                <Lock className="h-3.5 w-3.5" />
              ) : (
                <Unlock className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

          {/* Píldora 2: Zoom para laptop + Centrar */}
          <div className="flex items-center gap-0.5 rounded-full border border-white/10 bg-[#1c1b1a]/90 p-1 backdrop-blur-md">
            <button
              onClick={zoomOut}
              disabled={cameraLocked}
              title="Alejar zoom"
              aria-label="Alejar zoom"
              className="flex h-7 w-7 items-center justify-center rounded-full text-stone-300 transition hover:bg-white/10 active:scale-90 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={centerCamera}
              disabled={cameraLocked}
              title="Centrar vista"
              aria-label="Centrar vista"
              className="flex h-7 w-7 items-center justify-center rounded-full text-stone-300 transition hover:bg-white/10 active:scale-90 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Crosshair className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={zoomIn}
              disabled={cameraLocked}
              title="Acercar zoom"
              aria-label="Acercar zoom"
              className="flex h-7 w-7 items-center justify-center rounded-full text-stone-300 transition hover:bg-white/10 active:scale-90 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Píldora 3: Acción blanca estilo Remix */}
          <button
            onClick={resetCircuit}
            className="flex h-9 items-center gap-1.5 rounded-full bg-stone-100 px-3.5 text-xs font-semibold text-stone-900 shadow-sm transition hover:bg-white active:scale-95"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </header>

      {/* Vista Listado / Bornes */}
      {viewMode === 'bom' ? (
        <div className="pointer-events-auto mx-auto my-auto w-full max-w-4xl rounded-2xl border border-white/10 bg-[#1c1b1a]/95 p-6 text-stone-100 shadow-2xl backdrop-blur-md">
          <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <h2 className="text-sm font-semibold text-stone-100">
                Listado de Componentes y Borneras — TD-01
              </h2>
              <p className="text-xs text-stone-400">
                Haz clic en cualquier fila para inspeccionarlo en el tablero 3D
              </p>
            </div>
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-stone-300">
              {COMPONENT_ORDER.length} elementos
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-stone-400">
                  <th className="py-2 pr-3 font-medium">Tag</th>
                  <th className="py-2 pr-3 font-medium">Componente</th>
                  <th className="py-2 pr-3 font-medium">Categoría</th>
                  <th className="py-2 pr-3 font-medium">Bornes</th>
                  <th className="py-2 font-medium">Normativa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {COMPONENT_ORDER.map((id) => {
                  const item = PANEL_COMPONENTS[id]
                  return (
                    <tr
                      key={id}
                      onClick={() => {
                        selectComponent(id)
                        setViewMode('3d')
                      }}
                      className="cursor-pointer transition hover:bg-white/5"
                    >
                      <td className="py-2.5 pr-3 font-mono font-semibold text-amber-400">
                        {item.id}
                      </td>
                      <td className="py-2.5 pr-3 font-medium text-stone-200">
                        {item.name}
                      </td>
                      <td className="py-2.5 pr-3">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-stone-200">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${CATEGORY_DOT[item.category]}`}
                          />
                          {item.category}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 font-mono text-[11px] text-stone-400">
                        {item.terminals.join(' · ')}
                      </td>
                      <td className="py-2.5 text-[11px] text-amber-300/90">
                        {item.ricRef}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Vista 3D: solo píldora inferior izquierda + inspector opcional a la derecha */
        <div className="flex items-end justify-between gap-4">
          {/* Píldora compacta de simulación en esquina inferior izquierda */}
          <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 rounded-full border border-white/10 bg-[#1c1b1a]/90 p-1.5 backdrop-blur-md">
            <button
              onClick={toggleGridPower}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                gridPowered
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'text-stone-400 hover:bg-white/10'
              }`}
            >
              <Power className="h-3.5 w-3.5" />
              Red {gridPowered ? 'ON' : 'OFF'}
            </button>

            <button
              onClick={() => {
                selectComponent('Q1')
                toggleBreaker()
              }}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                breakerClosed
                  ? 'bg-red-500/20 text-red-300'
                  : 'text-stone-300 hover:bg-white/10'
              }`}
            >
              Q1 {breakerClosed ? 'Cerrado' : 'Abierto'}
            </button>

            <div className="mx-0.5 h-3.5 w-px bg-white/10" />

            <button
              onMouseDown={() => {
                selectComponent('S1')
                pressStart()
              }}
              onMouseUp={releaseStart}
              onMouseLeave={releaseStart}
              className="rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500 active:scale-95"
            >
              S1 Marcha
            </button>

            <button
              onMouseDown={() => {
                selectComponent('S0')
                pressStop()
              }}
              onMouseUp={releaseStop}
              onMouseLeave={releaseStop}
              className="rounded-full bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-500 active:scale-95"
            >
              S0 Paro
            </button>
          </div>

          {/* Inspector compacto (solo visible si hay un componente seleccionado) */}
          {selectedInfo && (
            <aside className="pointer-events-auto mr-20 w-72 rounded-2xl border border-white/10 bg-[#1c1b1a]/92 p-4 shadow-xl backdrop-blur-md">
              <div className="mb-2 flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-stone-300">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${CATEGORY_DOT[selectedInfo.category]}`}
                    />
                    {selectedInfo.category}
                  </span>
                  <h2 className="mt-1.5 text-sm font-semibold text-stone-100">
                    {selectedInfo.id} — {selectedInfo.name}
                  </h2>
                </div>
                <button
                  onClick={() => selectComponent(null)}
                  className="rounded-full px-1.5 py-0.5 text-xs text-stone-400 hover:bg-white/10 hover:text-stone-100"
                >
                  ✕
                </button>
              </div>

              <p className="text-xs leading-relaxed text-stone-300">
                {selectedInfo.description}
              </p>

              <div className="mt-3 flex flex-wrap gap-1">
                {selectedInfo.terminals.map((t) => (
                  <span
                    key={t}
                    className="rounded-md border border-white/10 bg-black/30 px-1.5 py-0.5 font-mono text-[10px] text-stone-300"
                  >
                    {t}
                  </span>
                ))}
              </div>

              <div className="mt-3 flex items-center gap-1.5 rounded-xl border border-amber-400/20 bg-amber-400/10 px-2.5 py-1.5 text-[11px] text-amber-200">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                <span>{selectedInfo.ricRef}</span>
              </div>
            </aside>
          )}
        </div>
      )}
    </div>
  )
}
