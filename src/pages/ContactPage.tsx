import { InquiryForm } from '../components/InquiryForm'
import { ORDER_EMAIL } from '../lib/assets'

export function ContactPage({
  onOpenChat,
  onBookCallback,
}: {
  onOpenChat: () => void
  onBookCallback: () => void
}) {
  return (
    <section className="mx-auto grid max-w-5xl gap-8 px-4 py-12 lg:grid-cols-2 sm:px-6">
      <div>
        <h1 className="font-display text-3xl text-white sm:text-5xl">CONTACT VOLTX</h1>
        <p className="mt-4 text-lg text-neutral-400">
          Order a bike, request a custom build, or ask about shipping. Messages go to{' '}
          <a className="text-volt" href={`mailto:${ORDER_EMAIL}`}>
            {ORDER_EMAIL}
          </a>
          .
        </p>
        <ul className="mt-6 space-y-3 text-neutral-300">
          <li>St. Louis, Missouri</li>
          <li>Sur-Ron Light Bee X, RFN Warrior, and custom electrics</li>
          <li>Virtual tours available on every listing</li>
        </ul>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onOpenChat}
            className="rounded-full bg-volt px-5 py-3 font-bold text-black"
          >
            Chat with Sales AI
          </button>
          <button
            type="button"
            onClick={onBookCallback}
            className="rounded-full border border-volt px-5 py-3 font-bold text-volt"
          >
            Book a Callback
          </button>
        </div>
      </div>
      <div className="rounded-2xl border border-line bg-panel p-5">
        <InquiryForm subject="VoltX Motors contact" submitLabel="Send message" />
      </div>
    </section>
  )
}
