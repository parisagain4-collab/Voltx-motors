import { BIKES, formatPrice } from '../data/bikes'
import { bikeImage, LOGO } from '../lib/assets'

export function AboutPage({
  onOpenChat,
  onBookCallback,
}: {
  onOpenChat: () => void
  onBookCallback: () => void
}) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="text-center">
        <img
          src={LOGO}
          alt="VoltX Motors"
          className="mx-auto h-24 w-auto max-w-sm object-contain"
        />
        <h1 className="mt-5 font-display text-3xl text-white sm:text-5xl">VOLTX MOTORS</h1>
        <p className="mx-auto mt-4 max-w-3xl text-lg leading-8 text-neutral-400">
          Based in St. Louis, MO. We specialize in high-performance electric dirt bikes —
          primarily Sur-Ron Light Bee X models and premium alternatives like RFN. Stock
          units and fully customized builds with upgraded suspension, batteries, and
          graphics. Every bike is inspected and ready to shred.
        </p>
      </div>

      <div className="mt-12 overflow-x-auto rounded-2xl border border-line">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-panel font-display text-xs tracking-wide text-volt">
            <tr>
              <th className="px-4 py-3">Model</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Top speed</th>
              <th className="px-4 py-3">Range</th>
              <th className="px-4 py-3">Battery</th>
            </tr>
          </thead>
          <tbody>
            {BIKES.map((bike) => (
              <tr key={bike.id} className="border-t border-line">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={bikeImage(bike.images[0])}
                      alt=""
                      className="h-10 w-12 rounded object-cover"
                    />
                    {bike.name}
                  </div>
                </td>
                <td className="px-4 py-3 text-volt">{formatPrice(bike.price)}</td>
                <td className="px-4 py-3">{bike.specs.topSpeed}</td>
                <td className="px-4 py-3">{bike.specs.range}</td>
                <td className="px-4 py-3">{bike.specs.battery}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {[
          ['Shipping', 'Local pickup in St. Louis or freight arranged after your order request.'],
          ['Financing', 'Ask about payment plans on the contact form. We confirm options by email.'],
          ['Custom work', 'Suspension, packs, bars, guards, and graphics quoted per build.'],
        ].map(([title, copy]) => (
          <div key={title} className="rounded-2xl border border-line bg-panel p-5">
            <h2 className="font-display text-lg text-white">{title}</h2>
            <p className="mt-2 text-neutral-400">{copy}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={onOpenChat}
          className="rounded-full bg-volt px-6 py-3 font-bold text-black"
        >
          Chat with Sales AI
        </button>
        <button
          type="button"
          onClick={onBookCallback}
          className="rounded-full border border-volt px-6 py-3 font-bold text-volt"
        >
          Book a Callback
        </button>
      </div>
    </section>
  )
}
