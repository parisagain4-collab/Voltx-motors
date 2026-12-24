import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { formatPrice, getBike } from '../data/bikes'
import { bikeImage } from '../lib/assets'
import { useCart } from '../context/CartContext'
import { InquiryForm } from '../components/InquiryForm'
import type { Bike } from '../data/bikes'

export function BikeDetailPage({
  onTour,
  onOpenChat,
  onBookCallback,
}: {
  onTour: (bike: Bike) => void
  onOpenChat: () => void
  onBookCallback: (bikeId?: string) => void
}) {
  const { id } = useParams()
  const bike = id ? getBike(id) : undefined
  const { add } = useCart()
  const [index, setIndex] = useState(0)

  if (!bike) {
    return (
      <section className="px-4 py-20 text-center">
        <h1 className="font-display text-3xl text-white">Bike not found</h1>
        <Link to="/bikes" className="mt-4 inline-block text-volt">
          Back to lineup
        </Link>
      </section>
    )
  }

  return (
    <section className="mx-auto grid max-w-7xl gap-8 overflow-x-hidden px-4 py-12 lg:grid-cols-2 sm:px-6">
      <div className="min-w-0">
        <img
          src={bikeImage(bike.images[index])}
          alt={bike.name}
          className="max-h-[70vh] w-full rounded-2xl bg-black object-contain"
        />
        <div className="mt-3 flex max-w-full gap-2 overflow-x-auto">
          {bike.images.map((image, imageIndex) => (
            <button
              key={image}
              type="button"
              onClick={() => setIndex(imageIndex)}
              className={`h-16 w-20 shrink-0 overflow-hidden rounded-lg border ${
                imageIndex === index ? 'border-volt' : 'border-line'
              }`}
            >
              <img src={bikeImage(image)} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      </div>
      <div className="min-w-0">
        {bike.badge && (
          <span className="rounded-full bg-amber px-2.5 py-1 text-xs font-bold text-black">
            {bike.badge}
          </span>
        )}
        <h1 className="mt-3 font-display text-3xl text-white sm:text-4xl">{bike.name}</h1>
        <p className="mt-3 font-display text-3xl text-volt">{formatPrice(bike.price)}</p>
        <p className="mt-4 text-lg text-neutral-300">{bike.desc}</p>
        <dl className="mt-6 grid grid-cols-2 gap-3 text-neutral-300">
          {Object.entries(bike.specs).map(([key, value]) => (
            <div key={key} className="rounded-xl border border-line bg-panel p-3">
              <dt className="text-xs uppercase tracking-wide text-neutral-500">{key}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onTour(bike)}
            className="rounded-full border border-volt px-5 py-3 font-bold text-volt"
          >
            Open virtual tour
          </button>
          <button
            type="button"
            onClick={() => add(bike.id)}
            className="rounded-full bg-volt px-5 py-3 font-bold text-black"
          >
            Add to cart
          </button>
          <button
            type="button"
            onClick={onOpenChat}
            className="rounded-full border border-line px-5 py-3 font-bold text-neutral-200 hover:border-volt hover:text-volt"
          >
            Chat with Sales AI
          </button>
          <button
            type="button"
            onClick={() => onBookCallback(bike.id)}
            className="rounded-full border border-line px-5 py-3 font-bold text-neutral-200 hover:border-volt hover:text-volt"
          >
            Book a Callback
          </button>
        </div>
        <div className="mt-8 rounded-2xl border border-line bg-panel p-5">
          <h2 className="mb-4 font-display text-lg text-white">Order inquiry</h2>
          <InquiryForm
            subject={`VoltX order: ${bike.name}`}
            bike={`${bike.name} - ${formatPrice(bike.price)}`}
            submitLabel="Place order"
          />
        </div>
      </div>
    </section>
  )
}
