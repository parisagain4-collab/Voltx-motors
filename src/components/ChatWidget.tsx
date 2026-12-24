import { useEffect, useRef, useState, type FormEvent } from 'react'
import { X, Zap } from 'lucide-react'
import { BIKES, formatPrice } from '../data/bikes'
import { ORDER_EMAIL } from '../lib/assets'

type Message = { role: 'user' | 'ai'; text: string }

function replyFor(text: string): string {
  const lower = text.toLowerCase()
  if (lower.includes('price') || lower.includes('cost') || lower.includes('how much')) {
    return `Stock Sur-Ron Light Bee X starts at ${formatPrice(4299)}. RFN Warrior SX-E8 is ${formatPrice(4799)}. Custom builds run from about ${formatPrice(5299)} up to ${formatPrice(7200)}.`
  }
  if (lower.includes('sur-ron') || lower.includes('surron') || lower.includes('light bee')) {
    return 'The Sur-Ron Light Bee X is our flagship: instant electric torque, about 45 mph, and a flickable trail chassis. We have stock colors and full customs. Open any card for the multi-angle tour.'
  }
  if (lower.includes('rfn') || lower.includes('warrior')) {
    return 'The RFN Warrior SX-E8 is $4,799 with a mid-drive, digital display, and aggressive stance. Check the studio shots in its virtual tour.'
  }
  if (lower.includes('custom') || lower.includes('upgrade')) {
    return 'Customs are our specialty: gold forks, better batteries, Renthal bars, Acerbis guards, and graphics. The orange performance build is $6,499 and the garage SHOWA build is $7,200.'
  }
  if (lower.includes('order') || lower.includes('buy') || lower.includes('purchase')) {
    return `Add bikes to the cart or use the order form on any tour. Requests go to ${ORDER_EMAIL}. You can also email that address directly.`
  }
  if (lower.includes('ship') || lower.includes('deliver') || lower.includes('pickup')) {
    return 'We are based in St. Louis, MO. Ask about local pickup or freight on the contact form and we will confirm timing for your bike.'
  }
  if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
    return 'Hey rider. Ask about Sur-Ron, RFN, pricing, or a custom build.'
  }

  const match = BIKES.find((bike) => lower.includes(bike.name.toLowerCase().split(' ')[0] ?? ''))
  if (match) {
    return `${match.name} is ${formatPrice(match.price)}. ${match.desc}`
  }

  return `Happy to help. Stock Light Bee X starts at ${formatPrice(4299)}. Tell me a model, budget, or custom idea.`
}

export function ChatWidget({
  open,
  onToggle,
}: {
  open: boolean
  onToggle: () => void
}) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'ai',
      text: "Hey! I'm the VoltX rider assistant. Ask about any Sur-Ron, specs, pricing, or custom builds.",
    },
  ])
  const [draft, setDraft] = useState('')
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, open])

  function send(event?: FormEvent) {
    event?.preventDefault()
    const text = draft.trim()
    if (!text) return
    setMessages((current) => [...current, { role: 'user', text }])
    setDraft('')
    window.setTimeout(() => {
      setMessages((current) => [...current, { role: 'ai', text: replyFor(text) }])
    }, 400)
  }

  return (
    <>
      <button
        type="button"
        onClick={onToggle}
        className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-volt text-black shadow-[0_5px_25px_rgba(0,255,136,0.4)] hover:scale-105"
        aria-label="Open rider chat"
      >
        <Zap />
      </button>
      {open && (
        <div className="fixed bottom-24 right-3 z-40 flex h-[min(500px,70vh)] w-[min(380px,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl border border-line bg-[#111] shadow-2xl sm:right-5">
          <div className="flex items-center justify-between bg-[#1a1a1a] px-4 py-3 font-display text-sm">
            <span>VoltX Rider Chat</span>
            <button type="button" onClick={onToggle} aria-label="Close chat">
              <X size={18} />
            </button>
          </div>
          <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-3">
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`max-w-[85%] rounded-xl px-3 py-2 text-sm leading-5 ${
                  message.role === 'user'
                    ? 'self-end bg-neutral-800'
                    : 'self-start border border-emerald-800 bg-[#1a2a1a]'
                }`}
              >
                {message.text}
              </div>
            ))}
            <div ref={endRef} />
          </div>
          <form onSubmit={send} className="flex gap-2 border-t border-line p-3">
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Ask about bikes..."
              className="flex-1 rounded-full bg-[#1a1a1a] px-3 py-2 text-white outline-none"
            />
            <button
              type="submit"
              className="rounded-full bg-volt px-4 font-bold text-black"
            >
              Send
            </button>
          </form>
        </div>
      )}
    </>
  )
}
