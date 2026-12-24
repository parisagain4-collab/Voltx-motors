import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { formatPrice, type Bike } from '../data/bikes'
import { bikeImage } from '../lib/assets'
import { useCart } from '../context/CartContext'
import { InquiryForm } from './InquiryForm'

export function TourModal({
  bike,
  onClose,
}: {
  bike: Bike | null
  onClose: () => void
}) {
  const { add } = useCart()
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (!bike) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowRight') {
        setIndex((value) => (value + 1) % bike.images.length)
      }
      if (event.key === 'ArrowLeft') {
        setIndex((value) => (value - 1 + bike.images.length) % bike.images.length)
      }
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [bike, onClose])

  if (!bike) return null

  const current = bike.images[index]

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-3 sm:p-6"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute right-4 top-4 rounded-full bg-neutral-800 p-2 text-white"
        aria-label="Close tour"
      >
        <X size={20} />
      </button>
      <div
        className="grid max-h-[92vh] w-full max-w-6xl overflow-y-auto rounded-2xl border border-neutral-700 bg-[#111] lg:grid-cols-[1.35fr_1fr]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="p-4 sm:p-6">
          <div className="relative overflow-hidden rounded-xl bg-black">
            <img
              src={bikeImage(current)}
              alt={`${bike.name} view ${index + 1}`}
              className="max-h-[52vh] w-full object-contain"
            />
            {bike.images.length > 1 && (
              <>
                <button
                  type="button"
                  className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/70 p-2"
                  onClick={() =>
                    setIndex((value) => (value - 1 + bike.images.length) % bike.images.length)
                  }
                  aria-label="Previous angle"
                >
                  <ChevronLeft />
                </button>
                <button
                  type="button"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/70 p-2"
                  onClick={() => setIndex((value) => (value + 1) % bike.images.length)}
                  aria-label="Next angle"
                >
                  <ChevronRight />
                </button>
              </>
            )}
          </div>
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {bike.images.map((image, imageIndex) => (
              <button
                key={image}
                type="button"
                onClick={() => setIndex(imageIndex)}
                className={`h-16 w-20 shrink-0 overflow-hidden rounded-lg border ${
                  imageIndex === index ? 'border-volt' : 'border-line'
                }`}
              >
                <img
                  src={bikeImage(image)}
                  alt={`${bike.name} thumbnail ${imageIndex + 1}`}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>
        <div className="border-t border-line p-4 sm:p-6 lg:border-l lg:border-t-0">
          {bike.badge && (
            <span className="rounded-full bg-amber px-2.5 py-1 text-xs font-bold text-black">
              {bike.badge}
            </span>
          )}
          <h2 className="mt-3 font-display text-2xl text-white">{bike.name}</h2>
          <p className="mt-2 font-display text-3xl text-volt">{formatPrice(bike.price)}</p>
          <p className="mt-3 text-neutral-300">{bike.desc}</p>
          <dl className="mt-4 grid grid-cols-2 gap-2 text-sm text-neutral-400">
            <div>
              <dt className="text-neutral-500">Motor</dt>
              <dd>{bike.specs.motor}</dd>
            </div>
            <div>
              <dt className="text-neutral-500">Battery</dt>
              <dd>{bike.specs.battery}</dd>
            </div>
            <div>
              <dt className="text-neutral-500">Top speed</dt>
              <dd>{bike.specs.topSpeed}</dd>
            </div>
            <div>
              <dt className="text-neutral-500">Range</dt>
              <dd>{bike.specs.range}</dd>
            </div>
          </dl>
          <button
            type="button"
            onClick={() => add(bike.id)}
            className="mt-4 w-full rounded-lg border border-volt py-3 font-bold text-volt hover:bg-volt hover:text-black"
          >
            Add to cart
          </button>
          <div className="mt-5">
            <h3 className="mb-3 font-display text-sm tracking-wide text-white">
              Order this bike
            </h3>
            <InquiryForm
              subject={`VoltX order: ${bike.name}`}
              bike={`${bike.name} - ${formatPrice(bike.price)}`}
              submitLabel="Place order"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
