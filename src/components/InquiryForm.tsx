import { useState, type FormEvent } from 'react'
import { ORDER_EMAIL, orderMailto, sendInquiry } from '../lib/formsubmit'

export function InquiryForm({
  subject,
  bike,
  cart,
  submitLabel = 'Send inquiry',
  onSuccess,
}: {
  subject: string
  bike?: string
  cart?: string
  submitLabel?: string
  onSuccess?: () => void
}) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'mailto'>('idle')
  const [error, setError] = useState('')

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    setStatus('sending')
    setError('')

    const result = await sendInquiry({
      name: String(data.get('name') ?? ''),
      email: String(data.get('email') ?? ''),
      phone: String(data.get('phone') ?? ''),
      message: String(data.get('message') ?? ''),
      subject,
      bike,
      cart,
    })

    if (result.ok) {
      setStatus('sent')
      form.reset()
      onSuccess?.()
      return
    }

    setStatus('mailto')
    setError(
      `We opened your email app as a backup. You can also write ${ORDER_EMAIL} directly.`,
    )
  }

  if (status === 'sent') {
    return (
      <div className="rounded-xl border border-volt/40 bg-volt/10 p-4 text-volt">
        Request sent. VoltX Motors will reply from {ORDER_EMAIL}.
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <input
        name="name"
        required
        placeholder="Your name"
        className="w-full rounded-lg border border-line bg-[#1a1a1a] px-3 py-3 text-white outline-none focus:border-volt"
      />
      <input
        name="email"
        type="email"
        required
        placeholder="Your email"
        className="w-full rounded-lg border border-line bg-[#1a1a1a] px-3 py-3 text-white outline-none focus:border-volt"
      />
      <input
        name="phone"
        type="tel"
        placeholder="Phone number"
        className="w-full rounded-lg border border-line bg-[#1a1a1a] px-3 py-3 text-white outline-none focus:border-volt"
      />
      <textarea
        name="message"
        required
        rows={4}
        placeholder="Customizations, shipping questions, or which bike you want"
        className="w-full rounded-lg border border-line bg-[#1a1a1a] px-3 py-3 text-white outline-none focus:border-volt"
      />
      <button
        type="submit"
        disabled={status === 'sending'}
        className="w-full rounded-lg bg-volt py-3 font-display text-sm font-bold tracking-wide text-black disabled:opacity-60"
      >
        {status === 'sending' ? 'Sending…' : submitLabel}
      </button>
      {error && <p className="text-sm text-amber">{error}</p>}
      <p className="text-sm text-neutral-500">
        Prefer email?{' '}
        <a className="text-volt hover:underline" href={orderMailto(subject)}>
          {ORDER_EMAIL}
        </a>
      </p>
    </form>
  )
}
