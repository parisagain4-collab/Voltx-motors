import { useEffect, useState } from 'react'
import { LOGO } from '../lib/assets'
import { playEngineSound } from '../lib/sound'

const KEY = 'voltx-entered'

export function IntroOverlay() {
  const [visible, setVisible] = useState(() => sessionStorage.getItem(KEY) !== '1')
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    if (!visible) return
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [visible])

  if (!visible) return null

  function enter() {
    playEngineSound()
    sessionStorage.setItem(KEY, '1')
    setLeaving(true)
    window.setTimeout(() => setVisible(false), 700)
  }

  return (
    <div
      className={`fixed inset-0 z-[80] flex flex-col items-center justify-center bg-black px-6 text-center transition-opacity duration-700 ${
        leaving ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="mb-6 w-full max-w-md overflow-hidden rounded-2xl border border-volt/40 shadow-[0_0_40px_rgba(0,255,136,0.25)]">
        <img src={LOGO} alt="VoltX Motors" className="h-auto w-full bg-black object-contain" />
      </div>
      <div className="relative mb-5 h-24 w-24 animate-spin rounded-full border-8 border-neutral-800 border-t-volt">
        <div className="absolute inset-3 rounded-full border-4 border-neutral-800" />
      </div>
      <h1 className="font-display text-3xl tracking-[0.2em] text-white sm:text-5xl">
        VOLTX MOTORS
      </h1>
      <p className="mt-3 max-w-md text-lg text-neutral-400">
        Electric Power. Off-Road Freedom. St. Louis, MO
      </p>
      <button
        type="button"
        onClick={enter}
        className="mt-8 rounded-full bg-gradient-to-r from-volt to-volt-dim px-10 py-4 font-display text-sm font-bold tracking-[0.18em] text-black transition hover:scale-105 hover:shadow-[0_0_30px_#00ff88]"
      >
        ENTER THE RIDE
      </button>
    </div>
  )
}
