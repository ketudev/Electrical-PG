# Bitácora Técnica — ElectricalSandbox

Esta bitácora documenta cómo está construida la aplicación, qué hace cada pieza del stack y cómo escalar el proyecto sin perder el orden.

---

## 1. Mapa del Stack (pensado desde Angular / Django)

| Herramienta | Qué hace en este proyecto | Puente mental (Angular / Django) |
| :--- | :--- | :--- |
| **Vite** | Servidor de desarrollo ultra rápido y empaquetador final (`vite.config.ts`). | Es el equivalente moderno y mucho más rápido al `angular-cli` (webpack/esbuild) para compilar TypeScript y servir el navegador con *Hot Reload*. |
| **React 19 + TypeScript** | Librería para construir la UI mediante funciones llamadas **componentes** que devuelven **JSX** (HTML dentro de TS). | En Angular tienes `component.ts` + `component.html` separados y clases con `@Component`. En React todo vive en una función `.tsx`: recibe `props` (como `@Input`) y usa *hooks* como `useState` o `useEffect`. |
| **Zustand** (`src/store/usePanelStore.ts`) | Estado global reactivo de la aplicación. | Es parecido a un **Servicio Singleton de Angular con RxJS (`BehaviorSubject`)**, pero sin boilerplate: cualquier componente (2D o 3D) lee una propiedad y se re-renderiza automáticamente cuando cambia. |
| **Three.js + React Three Fiber (R3F)** | Motor WebGL 3D. R3F permite escribir objetos 3D (`<mesh>`, `<boxGeometry>`) como si fueran etiquetas JSX de React. | En vez de manipular el DOM HTML, R3F manipula el grafo de escena 3D de Three.js de forma declarativa. |
| **`@react-three/drei`** | Colección de utilidades listas para R3F: cámara CAD (`CameraControls`), grilla (`Grid`), bordes CAD (`Edges`), sombras de contacto (`ContactShadows`), texto 3D (`Text`) y cubo de ejes (`GizmoHelper`). | Como una librería de componentes UI (Angular Material), pero para objetos 3D. |
| **Tailwind CSS v4** | Estilos mediante clases utilitarias directo en `className` (`bg-slate-950/80`, `rounded-xl`, `flex`). | En vez de mantener archivos `.scss` por componente, aplicas el diseño directo en el JSX. |

---

## 2. Arquitectura Actual (Fase 1 — Demo)

La regla de oro de este proyecto es **separar la lógica eléctrica del render 3D**:

```text
src/
├── store/
│   └── usePanelStore.ts       # Cerebro eléctrico + estado de cámara/puerta/selección
├── components/
│   ├── scene/                 # Mundo 3D (Three.js / R3F)
│   │   ├── CadViewport.tsx    # Canvas 3D, luces, grilla, cámara CAD y gizmo
│   │   ├── ControlPanel3D.tsx # Gabinete, riel DIN, canaletas y puerta abatible
│   │   ├── DinComponents.tsx  # Q1, KM1, Pulsadores S0/S1 y Luces Piloto H1/H2
│   │   └── WireBundle.tsx     # Cables 3D curvos (CatmullRomCurve3 + TubeGeometry)
│   └── ui/
│       └── CadHud.tsx         # Interfaz flotante 2D (barra superior, operación, inspector)
├── App.tsx                    # Une CadViewport (fondo) + CadHud (capa superior)
└── index.css                  # Configuración global de Tailwind y pantalla completa
```

### ¿Cómo funciona el circuito simulado? (`usePanelStore.ts`)
La función `evaluateCircuit(...)` implementa una **partida directa con auto-retención**:
1. **Bus energizado:** Solo hay tensión si la Red (`gridPowered`) está activa **y** el disyuntor `Q1` (`breakerClosed`) está cerrado.
2. **Bobina de `KM1`:** Se energiza si hay tensión en el bus, **no** se está presionando Paro (`S0`, contacto NC), y se cumple que **se presiona Marcha (`S1`) O `KM1` ya estaba retenido** (simulando el contacto auxiliar 13-14 en paralelo).
3. **Reactividad 3D:**
   * `DinComponents.tsx` y `WireBundle.tsx` se suscriben al store con `usePanelStore((s) => s.contactorEnergized)`.
   * Cuando cambia el estado, `useFrame` (el loop de 60 FPS de Three.js) interpola suavemente (`lerp`) la palanca de `Q1`, el núcleo móvil de `KM1`, los botones y la apertura de la puerta.

### Conceptos clave de React que verás en el código
* **`useRef`**: Guarda una referencia directa a un objeto 3D de Three.js (ej. `doorPivotRef`) para animarlo a 60 FPS dentro de `useFrame` sin disparar re-renders de React.
* **`useEffect`**: Ejecuta efectos secundarios cuando cambia una variable (ej. en `CadViewport.tsx`, centrar la cámara cuando cambia `cameraCenterNonce`). Es similar a `ngOnChanges` + `ngOnInit`.
* **`useMemo`**: Memoriza cálculos pesados (ej. generar la geometría de un cable 3D en `WireBundle.tsx`) para no recalcularlos en cada render.

---

## 3. ¿Necesito Base de Datos para guardar tableros?

**No en esta etapa.**
* **Fase 1 y 2 (Local):** Un tablero diseñado en el playground es básicamente un **JSON** (lista de componentes, sus posiciones en el riel DIN y lista de cables entre bornes). Puedes guardarlo gratis e instantáneamente en `localStorage` del navegador o con botones de **Exportar / Importar `.json`**.
* **Fase 3 (Nube / Usuarios):** Cuando quieras cuentas de usuario, compartir enlaces de tableros o guardar historial de consultas, **Supabase** (PostgreSQL + Auth + Storage) + **Vercel** para desplegar el frontend encajan perfecto (muy similar a usar Django + Postgres, pero sin mantener servidor propio para el CRUD).

---

## 4. Próximos Pasos (Roadmap)
1. **Fase 2 — Editor / Playground:** Catálogo lateral para agregar/mover módulos en el riel DIN y herramienta interactiva para hacer clic de borne A a borne B y crear cables nuevos.
2. **Fase 3 — Diagramas 2D + ATS:** Vista dividida con **React Flow** sincronizada con el 3D + simulación pre-armada de **Tablero de Transferencia Automática (Red – Grupo Electrógeno)**.
3. **Fase 4 — Normativa RIC + Agente Gemini:** Indexar los `.md` de `RIC/md` para búsqueda instantánea y conectar un backend ligero con Gemini API para consultar normativa y validar tableros.
