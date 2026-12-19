import { useState } from 'react'
import { CadViewport } from './components/scene/CadViewport'
import { CadHud } from './components/ui/CadHud'
import { HomeMenu } from './components/ui/HomeMenu'

export function App() {
  const [screen, setScreen] = useState<'menu' | 'sandbox'>('sandbox')

  if (screen === 'menu') {
    return <HomeMenu onOpenSandbox={() => setScreen('sandbox')} />
  }

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#4a4846]">
      <CadViewport />
      <CadHud onBackToMenu={() => setScreen('menu')} />
    </main>
  )
}

export default App
