import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { PhoneCall, Send, ShoppingBag, X, Zap } from 'lucide-react'
import { BIKES, formatPrice } from '../data/bikes'
import { bikeImage, ORDER_EMAIL } from '../lib/assets'
import { useCart } from '../context/CartContext'
import { sendInquiry } from '../lib/formsubmit'
import {
  CALLBACK_SUBJECT,
  CALLBACK_WINDOWS,
  defaultSalesChips,
  initialGreeting,
  replyWithAssistant,
  type BikeRecommendation,
  type CallbackWindow,
  type ChatTurn,
  type SalesContext,
} from '../lib/salesAssistant'

type ChatMessage = {
  id: string
  role: 'user' | 'ai'
  text: string
  bikes?: BikeRecommendation[]
}

type CallbackSeed = {
  nonce: number
  bikeId?: string
}

const greeting = initialGreeting()

export function ChatWidget({
  open,
  onToggle,
  callbackSeed,
}: {
  open: boolean
  onToggle: () => void
  callbackSeed?: CallbackSeed | null
}) {
  const { add } = useCart()
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 'greet', role: 'ai', text: greeting.text, bikes: greeting.bikes },
  ])
  const [context, setContext] = useState<SalesContext>(greeting.context)
  const [chips, setChips] = useState<string[]>(greeting.chips)
  const [draft, setDraft] = useState('')
  const [typing, setTyping] = useState(false)
  const [callbackOpen, setCallbackOpen] = useState(false)
  const [callbackBikeId, setCallbackBikeId] = useState('')
  const [appliedCallbackNonce, setAppliedCallbackNonce] = useState(0)
  const endRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  if (callbackSeed && callbackSeed.nonce !== appliedCallbackNonce) {
    setAppliedCallbackNonce(callbackSeed.nonce)
    setCallbackOpen(true)
    if (callbackSeed.bikeId) setCallbackBikeId(callbackSeed.bikeId)
  }

  if (!open && callbackOpen) {
    setCallbackOpen(false)
  }

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, open, typing, callbackOpen])

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  async function sendText(raw: string) {
    const text = raw.trim()
    if (!text || typing) return

    const userMessage: ChatMessage = { id: `u-${Date.now()}`, role: 'user', text }
    setMessages((current) => [...current, userMessage])
    setDraft('')
    setTyping(true)

    const history: ChatTurn[] = [...messages, userMessage].map((message) => ({
      role: message.role === 'user' ? 'user' : 'assistant',
      text: message.text,
    }))

    const reply = await replyWithAssistant(text, context, history)
    const wait = reply.source === 'local' ? 450 : 0
    await new Promise((resolve) => window.setTimeout(resolve, wait))

    setContext(reply.context)
    setChips(reply.chips)
    setMessages((current) => [
      ...current,
      { id: `a-${Date.now()}`, role: 'ai', text: reply.text, bikes: reply.bikes },
    ])
    if (reply.openCallback) {
      setCallbackOpen(true)
      if (reply.callbackBikeId) setCallbackBikeId(reply.callbackBikeId)
    }
    setTyping(false)
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    void sendText(draft)
  }

  function openCallbackForm(bikeId?: string) {
    setCallbackOpen(true)
    if (bikeId) setCallbackBikeId(bikeId)
  }

  return (
    <>
      <button
        type="button"
        onClick={onToggle}
        className="fixed bottom-5 right-5 z-40 flex h-14 items-center gap-2 rounded-full bg-volt px-4 text-black shadow-[0_5px_25px_rgba(0,255,136,0.4)] hover:scale-105 sm:px-5"
        aria-label={open ? 'Close sales chat' : 'Open sales chat'}
      >
        <Zap size={22} />
        <span className="hidden font-display text-xs font-bold tracking-wide sm:inline">
          SALES AI
        </span>
      </button>

      {open && (
        <div className="fixed inset-x-2 bottom-[5.5rem] z-40 flex h-[min(680px,78vh)] flex-col overflow-hidden rounded-2xl border border-line bg-[#111] shadow-2xl sm:inset-x-auto sm:right-5 sm:w-[min(420px,calc(100vw-1.5rem))]">
          <div className="flex items-center justify-between border-b border-line bg-[#161616] px-4 py-3">
            <div>
              <p className="font-display text-sm tracking-wide text-white">VoltX Sales Concierge</p>
              <p className="text-xs text-volt">St. Louis · Sur-Ron, RFN & customs</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openCallbackForm(context.interestedBikeId)}
                className="rounded-full border border-volt/50 px-2.5 py-1 text-xs font-bold text-volt hover:bg-volt hover:text-black"
              >
                Callback
              </button>
              <button type="button" onClick={onToggle} aria-label="Close chat">
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-3">
            {messages.map((message) => (
              <div key={message.id} className="flex flex-col gap-2">
                <div
                  className={`max-w-[92%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm leading-5 ${
                    message.role === 'user'
                      ? 'self-end bg-neutral-800 text-white'
                      : 'self-start border border-emerald-900/80 bg-[#142016] text-neutral-100'
                  }`}
                >
                  {message.text}
                </div>
                {message.bikes && message.bikes.length > 0 && (
                  <div className="flex flex-col gap-2">
                    {message.bikes.map((bike) => (
                      <BikeRecoCard
                        key={`${message.id}-${bike.id}`}
                        bike={bike}
                        onAdd={() => add(bike.id)}
                        onAsk={() => void sendText(`Tell me more about ${bike.name}`)}
                      />
                    ))}
                  </div>
                )}
              </div>
            ))}

            {typing && (
              <div className="self-start rounded-2xl border border-emerald-900/80 bg-[#142016] px-3 py-2">
                <span className="sr-only">Sales concierge is typing</span>
                <span className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-volt [animation-delay:-0.2s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-volt [animation-delay:-0.1s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-volt" />
                </span>
              </div>
            )}

            {callbackOpen && (
              <CallbackForm
                bikeId={callbackBikeId}
                onBikeId={setCallbackBikeId}
                onCancel={() => setCallbackOpen(false)}
                onSubmitted={(windowLabel, bikeLabel, viaMailto) => {
                  setCallbackOpen(false)
                  setChips(defaultSalesChips())
                  setMessages((current) => [
                    ...current,
                    {
                      id: `cb-${Date.now()}`,
                      role: 'ai',
                      text: viaMailto
                        ? `I could not send the callback automatically. Your email app should open a message to ${ORDER_EMAIL} for a ${windowLabel} call${bikeLabel ? ` about the ${bikeLabel}` : ''}. If it does not open, email that address with your name and phone.`
                        : `You're booked. VoltX Motors will call you during ${windowLabel}${bikeLabel ? ` about the ${bikeLabel}` : ''}. If you need us sooner, email ${ORDER_EMAIL}.`,
                    },
                  ])
                }}
              />
            )}
            <div ref={endRef} />
          </div>

          <div className="border-t border-line px-3 py-2">
            <div className="flex gap-2 overflow-x-auto pb-1">
              {chips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => {
                    if (chip === 'Book a callback') {
                      openCallbackForm(context.interestedBikeId)
                      return
                    }
                    void sendText(chip)
                  }}
                  className="shrink-0 rounded-full border border-line bg-[#1a1a1a] px-3 py-1.5 text-xs font-semibold text-neutral-200 hover:border-volt hover:text-volt"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={onSubmit} className="flex gap-2 border-t border-line p-3">
            <input
              ref={inputRef}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Ask about bikes, financing, shipping..."
              className="flex-1 rounded-full bg-[#1a1a1a] px-3 py-2 text-white outline-none"
            />
            <button
              type="submit"
              disabled={typing}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-volt text-black disabled:opacity-60"
              aria-label="Send"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </>
  )
}

function BikeRecoCard({
  bike,
  onAdd,
  onAsk,
}: {
  bike: BikeRecommendation
  onAdd: () => void
  onAsk: () => void
}) {
  return (
    <article className="overflow-hidden rounded-xl border border-line bg-[#161616]">
      <div className="flex gap-3 p-2.5">
        <img
          src={bikeImage(bike.image)}
          alt={bike.name}
          className="h-16 w-20 shrink-0 rounded-lg object-cover"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-white">{bike.name}</p>
          <p className="font-display text-sm text-volt">{bike.priceLabel}</p>
          <p className="truncate text-xs text-neutral-400">{bike.highlights.join(' · ')}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 border-t border-line px-2.5 py-2">
        <Link
          to={bike.path}
          className="rounded-full border border-volt px-3 py-1 text-xs font-bold text-volt hover:bg-volt hover:text-black"
        >
          View bike
        </Link>
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex items-center gap-1 rounded-full bg-volt px-3 py-1 text-xs font-bold text-black"
        >
          <ShoppingBag size={12} /> Add to cart
        </button>
        <button
          type="button"
          onClick={onAsk}
          className="rounded-full border border-line px-3 py-1 text-xs font-bold text-neutral-300"
        >
          Ask more
        </button>
      </div>
    </article>
  )
}

function CallbackForm({
  bikeId,
  onBikeId,
  onCancel,
  onSubmitted,
}: {
  bikeId: string
  onBikeId: (id: string) => void
  onCancel: () => void
  onSubmitted: (windowLabel: string, bikeLabel: string, viaMailto: boolean) => void
}) {
  const [status, setStatus] = useState<'idle' | 'sending'>('idle')
  const [error, setError] = useState('')

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = String(data.get('name') ?? '').trim()
    const phone = String(data.get('phone') ?? '').trim()
    const windowLabel = String(data.get('window') ?? '') as CallbackWindow
    const selectedId = String(data.get('bike') ?? '')
    const note = String(data.get('note') ?? '').trim()
    const bike = BIKES.find((entry) => entry.id === selectedId)
    const bikeLabel = bike ? `${bike.name} (${formatPrice(bike.price)})` : 'Not sure yet'

    if (!name || !phone || !windowLabel) {
      setError('Name, phone, and a callback window are required.')
      return
    }

    setStatus('sending')
    setError('')

    const result = await sendInquiry({
      name,
      phone,
      subject: CALLBACK_SUBJECT,
      bike: bikeLabel,
      message: [
        'VoltX Motors callback request',
        `Preferred window: ${windowLabel}`,
        `Bike of interest: ${bikeLabel}`,
        note ? `Note: ${note}` : 'Note: none',
      ].join('\n'),
    })

    setStatus('idle')
    onSubmitted(windowLabel, bike ? bike.name : '', !result.ok)
  }

  return (
    <form
      onSubmit={(event) => void onSubmit(event)}
      className="rounded-2xl border border-volt/30 bg-[#141414] p-3"
    >
      <div className="mb-3 flex items-center justify-between">
        <p className="flex items-center gap-2 font-display text-xs tracking-wide text-volt">
          <PhoneCall size={14} /> BOOK A CALLBACK
        </p>
        <button type="button" onClick={onCancel} className="text-xs text-neutral-400 hover:text-white">
          Cancel
        </button>
      </div>
      <div className="space-y-2">
        <label className="block text-xs text-neutral-400">
          Name
          <input
            name="name"
            required
            placeholder="Your name"
            className="mt-1 w-full rounded-lg border border-line bg-[#1a1a1a] px-3 py-2 text-sm text-white outline-none focus:border-volt"
          />
        </label>
        <label className="block text-xs text-neutral-400">
          Phone number
          <input
            name="phone"
            type="tel"
            required
            placeholder="Phone number"
            className="mt-1 w-full rounded-lg border border-line bg-[#1a1a1a] px-3 py-2 text-sm text-white outline-none focus:border-volt"
          />
        </label>
        <label className="block text-xs text-neutral-400">
          Preferred callback window
          <select
            name="window"
            required
            defaultValue={CALLBACK_WINDOWS[0]}
            className="mt-1 w-full rounded-lg border border-line bg-[#1a1a1a] px-3 py-2 text-sm text-white outline-none focus:border-volt"
          >
            {CALLBACK_WINDOWS.map((windowLabel) => (
              <option key={windowLabel} value={windowLabel}>
                {windowLabel}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-xs text-neutral-400">
          Bike of interest
          <select
            name="bike"
            value={bikeId}
            onChange={(event) => onBikeId(event.target.value)}
            className="mt-1 w-full rounded-lg border border-line bg-[#1a1a1a] px-3 py-2 text-sm text-white outline-none focus:border-volt"
          >
            <option value="">Not sure yet</option>
            {BIKES.map((bike) => (
              <option key={bike.id} value={bike.id}>
                {bike.name} — {formatPrice(bike.price)}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-xs text-neutral-400">
          Optional note
          <textarea
            name="note"
            rows={2}
            placeholder="Test ride, trade-in, freight..."
            className="mt-1 w-full rounded-lg border border-line bg-[#1a1a1a] px-3 py-2 text-sm text-white outline-none focus:border-volt"
          />
        </label>
        <button
          type="submit"
          disabled={status === 'sending'}
          className="w-full rounded-lg bg-volt py-2 font-display text-xs font-bold tracking-wide text-black disabled:opacity-60"
        >
          {status === 'sending' ? 'Sending…' : 'Request callback'}
        </button>
        {error && <p className="text-xs text-amber">{error}</p>}
      </div>
    </form>
  )
}
