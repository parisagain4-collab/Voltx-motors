import { Link } from 'react-router-dom'
import { formatPrice, type Bike } from '../data/bikes'
import { bikeImage } from '../lib/assets'
import { useCart } from '../context/CartContext'

export function BikeCard({
  bike,
  onTour,
}: {
  bike: Bike
  onTour: (bike: Bike) => void
}) {
  const { add } = useCart()

  return (
    <article className="group overflow-hidden rounded-2xl border border-line bg-panel transition hover:-translate-y-1 hover:border-volt hover:shadow-[0_20px_40px_rgba(0,255,136,0.12)]">
      <button
        type="button"
        onClick={() => onTour(bike)}
        className="relative block w-full overflow-hidden"
      >
        {bike.badge && (
          <span className="absolute right-3 top-3 z-10 rounded-full bg-amber px-2.5 py-1 text-xs font-bold text-black">
            {bike.badge}
          </span>
        )}
        <img
          src={bikeImage(bike.images[0])}
          alt={bike.name}
          className="h-56 w-full object-cover transition duration-500 group-hover:scale-105 sm:h-60"
        />
      </button>
      <div className="space-y-3 p-5">
        <div className="flex flex-wrap gap-2">
          {bike.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-line px-2 py-0.5 text-xs text-neutral-400"
            >
              {tag}
            </span>
          ))}
        </div>
        <h3 className="font-display text-lg text-white">{bike.name}</h3>
        <p className="line-clamp-2 text-neutral-400">{bike.desc}</p>
        <p className="font-display text-2xl text-volt">{formatPrice(bike.price)}</p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onTour(bike)}
            className="rounded-full border border-volt px-4 py-2 text-sm font-bold text-volt hover:bg-volt hover:text-black"
          >
            Virtual tour
          </button>
          <button
            type="button"
            onClick={() => add(bike.id)}
            className="rounded-full bg-volt px-4 py-2 text-sm font-bold text-black hover:bg-volt-dim"
          >
            Add to cart
          </button>
          <Link
            to={`/bikes/${bike.id}`}
            className="rounded-full border border-line px-4 py-2 text-sm font-bold text-neutral-200 hover:border-white"
          >
            Details
          </Link>
        </div>
      </div>
    </article>
  )
}
