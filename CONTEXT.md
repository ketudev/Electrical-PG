# Contexto y Hoja de Ruta — Electrical PG (`ElectricalSandbox`)

Este documento resume la visión del proyecto, las decisiones de diseño actuales y los próximos pasos para poder continuar el desarrollo desde cualquier máquina.

---

## 1. Visión del Proyecto

Construir un **playground y simulador 3D interactivo de tableros eléctricos de control y comando**, combinando:
1. **Playground 3D libre:** Crear tableros, montar componentes sobre riel DIN, cablear bornes y probar la lógica eléctrica en tiempo real.
2. **Simulaciones de sistemas reales pre-armados:** Por ejemplo, **Tablero de Transferencia Automática (ATS)** para grupos electrógenos, partidas estrella-triángulo, inversión de giro, etc.
3. **Consulta rápida de normativa chilena (RIC):** Los 19 pliegos están en `RIC/md/` (texto estructurado para búsqueda/RAG) y `RIC/pdf/` (diagramas oficiales).
4. **Agente IA (Gemini API):** Asistente capaz de responder dudas normativas citando el RIC y validar si un tablero armado cumple con la normativa.

---

## 2. Estilo Visual y UX (Inspiración: Madera.app)

* **Menú Principal (`src/components/ui/HomeMenu.tsx`):**
  * Fondo carbón oscuro mate (`#161514`), ícono amarillo superior izquierdo y tarjetas `#1f1e1d` con esquemas vectoriales en amarillo (`#facc15`).
* **Viewport 3D (`src/components/scene/CadViewport.tsx`):**
  * Fondo gris carbón mate (`#4a4846`), piso con grilla radial de puntos sutiles (`DottedFloorGrid`), sombras de contacto (`ContactShadows`) y bordes CAD nítidos (`<Edges>`) en gabinete y componentes.
* **HUD Minimalista (`src/components/ui/CadHud.tsx`):**
  * Píldoras flotantes oscuras (`#1c1b1a/90`) en las esquinas dejando libre el centro para el modelo 3D.
  * Selector `Diseño 3D` / `Listado de Componentes y Borneras` (equivalente al *Design / Cutlist* de Madera).
* **Controles de Cámara (pensados para laptop + estilo Blender):**
  * **Rotar:** Clic izquierdo + arrastrar.
  * **Mover cámara en 3D (Pan estilo Blender):** Mantener `Ctrl` + clic izquierdo + arrastrar.
  * **Zoom laptop:** Botones `-` / `Centrar` / `+` en la barra superior derecha.
  * **Bloqueo real de cámara:** Botón de candado congela completamente `CameraControls` (`enabled={!cameraLocked}`) en la posición/eje actual (por ejemplo, tras hacer clic en el eje `Z` del gizmo).

---

## 3. Arquitectura Actual (Fase 1)

* **Lógica eléctrica desacoplada del 3D:** `src/store/usePanelStore.ts` (Zustand) contiene el estado eléctrico puro (`evaluateCircuit` para partida directa con auto-retención `Q1`, `KM1`, `S0`, `S1`, `H1`, `H2`).
* **Escena 3D:** `ControlPanel3D.tsx`, `DinComponents.tsx`, `WireBundle.tsx`.
* **Documentación de aprendizaje:** `BITACORA.md` explica Vite, React, R3F, Zustand y Tailwind con puentes conceptuales a Angular y Django.

---

## 4. Cómo continuar en otra máquina

```bash
git clone https://github.com/ketudev/Electrical-PG.git
cd Electrical-PG
npm install
npm run dev
```

Para verificar compilación TypeScript + Vite:
```bash
npm run build
```

---

## 5. Próximos Pasos Planeados

1. **Fase 2 — Playground Modular:**
   * Catálogo para agregar/quitar/mover componentes sobre el riel DIN.
   * Cableado interactivo haciendo clic de borne origen a borne destino (generando `CatmullRomCurve3` + `TubeGeometry` automático por canaletas).
   * Persistencia local (`localStorage` + exportar/importar `.json`); más adelante **Supabase + Vercel** si se agregan cuentas de usuario.
2. **Fase 3 — Diagramas 2D + Transferencia ATS:**
   * Vista dividida con **React Flow** (`@xyflow/react`) sincronizada con el estado del 3D.
   * Simulación completa de **Tablero de Transferencia Automática Red–Grupo Electrógeno** (contactores `KM1`/`KM2` con enclavamiento, temporizadores TON/TOF, falla de red).
3. **Fase 4 — Buscador RIC + Agente Gemini:**
   * Indexar `RIC/md/*.md` por pliego y artículo + visor de esquemas de `RIC/pdf/*.pdf`.
   * Backend ligero (Node/Vercel Serverless) con `@google/genai` para consultar el RIC y auditar el tablero.
