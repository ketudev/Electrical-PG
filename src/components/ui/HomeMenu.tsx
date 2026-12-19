import { BookOpen, Zap } from 'lucide-react'

interface HomeMenuProps {
  onOpenSandbox: () => void
}

/**
 * Menú principal estilo Madera.app:
 * Fondo carbón oscuro (#161514), tarjetas limpias con esquemas en amarillo (#facc15).
 */
export function HomeMenu({ onOpenSandbox }: HomeMenuProps) {
  return (
    <div className="min-h-screen w-full overflow-y-auto bg-[#161514] text-stone-100">
      {/* Barra superior */}
      <header className="flex items-center justify-between px-6 py-4">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-amber-400 text-stone-950 shadow-xs">
          <Zap className="h-4 w-4 fill-stone-950" />
        </div>

        <button
          onClick={onOpenSandbox}
          className="flex items-center gap-1.5 rounded-lg bg-stone-100 px-3.5 py-1.5 text-xs font-semibold text-stone-900 transition hover:bg-white"
        >
          <BookOpen className="h-3.5 w-3.5" />
          Normativa RIC
        </button>
      </header>

      {/* Contenido central */}
      <main className="mx-auto max-w-5xl px-6 pb-16 pt-8">
        <div className="mb-8 flex items-baseline gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-stone-100">
            ElectricalSandbox
          </h1>
          <span className="text-xs text-stone-400">
            Simulador 3D de tableros de control y comando
          </span>
        </div>

        {/* Grilla de tarjetas estilo Madera */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Tarjeta 1: Tablero Partida Directa (Activo) */}
          <button
            onClick={onOpenSandbox}
            className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#1f1e1d] p-6 text-left transition hover:border-amber-400/50 hover:bg-[#252422]"
          >
            <div className="flex h-64 w-full items-center justify-center">
              {/* Ilustración esquemática en amarillo estilo Madera */}
              <svg
                viewBox="0 0 220 180"
                className="h-44 w-44 transition duration-300 group-hover:scale-105"
                fill="none"
              >
                {/* Marco del gabinete */}
                <rect
                  x="48"
                  y="16"
                  width="124"
                  height="148"
                  rx="4"
                  fill="#facc15"
                  stroke="#161514"
                  strokeWidth="2.5"
                />
                <rect
                  x="56"
                  y="24"
                  width="108"
                  height="132"
                  rx="2"
                  fill="#1f1e1d"
                  stroke="#facc15"
                  strokeWidth="2"
                />
                {/* Riel DIN superior */}
                <line x1="66" y1="62" x2="154" y2="62" stroke="#facc15" strokeWidth="2.5" />
                {/* Disyuntor Q1 */}
                <rect x="74" y="42" width="24" height="40" rx="2" fill="#facc15" />
                <rect x="81" y="56" width="10" height="8" fill="#161514" />
                {/* Contactor KM1 */}
                <rect x="112" y="40" width="34" height="44" rx="2" fill="#facc15" />
                <rect x="122" y="52" width="14" height="14" fill="#161514" />
                {/* Pilotos y pulsadores inferiores */}
                <circle cx="88" cy="116" r="8" fill="#facc15" />
                <circle cx="132" cy="116" r="8" fill="#facc15" />
                <circle cx="88" cy="138" r="6" stroke="#facc15" strokeWidth="2.5" />
                <circle cx="132" cy="138" r="6" stroke="#facc15" strokeWidth="2.5" />
              </svg>
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-sm font-semibold text-stone-100">
                Tablero TD-01 · Partida Directa
              </span>
              <span className="rounded-full bg-amber-400/15 px-2.5 py-0.5 text-[11px] font-medium text-amber-300">
                Demo Activa
              </span>
            </div>
          </button>

          {/* Tarjeta 2: Transferencia Automática ATS (Próximamente) */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#1f1e1d]/70 p-6 text-left opacity-80">
            <div className="flex h-64 w-full items-center justify-center">
              <svg viewBox="0 0 260 180" className="h-44 w-52" fill="none">
                {/* Gabinete doble celda */}
                <rect
                  x="24"
                  y="24"
                  width="98"
                  height="132"
                  rx="3"
                  fill="#facc15"
                  stroke="#161514"
                  strokeWidth="2.5"
                />
                <rect
                  x="138"
                  y="24"
                  width="98"
                  height="132"
                  rx="3"
                  fill="#facc15"
                  stroke="#161514"
                  strokeWidth="2.5"
                />
                {/* Detalles internos */}
                <rect x="34" y="34" width="78" height="112" fill="#1f1e1d" />
                <rect x="148" y="34" width="78" height="112" fill="#1f1e1d" />
                <rect x="46" y="54" width="54" height="32" rx="2" fill="#facc15" />
                <rect x="160" y="54" width="54" height="32" rx="2" fill="#facc15" />
                <line x1="73" y1="98" x2="187" y2="98" stroke="#facc15" strokeWidth="2.5" strokeDasharray="5 4" />
                <circle cx="73" cy="122" r="7" fill="#facc15" />
                <circle cx="187" cy="122" r="7" fill="#facc15" />
              </svg>
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-sm font-semibold text-stone-200">
                Transferencia Automática (ATS)
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-stone-400">
                Próximamente
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
