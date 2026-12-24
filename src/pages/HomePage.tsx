import { Link } from 'react-router-dom'
import { BIKES } from '../data/bikes'
import { ALL_PHOTOS } from '../data/photos'
import { bikeImage, HERO } from '../lib/assets'
import { BikeCard } from '../components/BikeCard'
import type { Bike } from '../data/bikes'

export function HomePage({
  onTour,
  onOpenChat,
  onBookCallback,
}: {
  onTour: (bike: Bike) => void
  onOpenChat: () => void
  onBookCallback: () => void
}) {
  const featured = BIKES.filter((bike) =>
    ['light-bee-x-black', 'orange-performance', 'rfn-warrior', 'custom-garage'].includes(
      bike.id,
    ),
  )

  return (
    <>
      <section className="relative flex min-h-[78vh] items-center justify-center overflow-hidden px-4 text-center">
        <img
          src={HERO}
          alt="Custom garage Sur-Ron build"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/65 to-ink" />
        <div className="relative z-10 max-w-3xl py-20">
          <p className="font-display text-xs tracking-[0.35em] text-volt">ST. LOUIS, MO</p>
          <h1 className="mt-4 font-display text-4xl text-white sm:text-6xl">RIDE THE FUTURE</h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-neutral-200 sm:text-xl">
            Premium Sur-Ron Light Bee X and electric dirt bikes. Custom builds, instant
            torque, zero emissions.
          </p>
          <div className="mx-auto mt-8 grid max-w-xl grid-cols-1 gap-3 sm:grid-cols-2">
            <Link
              to="/bikes"
              className="rounded-full bg-volt px-6 py-3 text-center font-display text-sm font-bold tracking-wide text-black hover:shadow-[0_10px_30px_rgba(0,255,136,0.4)]"
            >
              EXPLORE BIKES
            </Link>
            <Link
              to="/gallery"
              className="rounded-full border border-white/40 px-6 py-3 text-center font-display text-sm font-bold tracking-wide text-white"
            >
              SHOP PHOTOS
            </Link>
            <button
              type="button"
              onClick={onOpenChat}
              className="rounded-full border border-volt px-6 py-3 font-display text-sm font-bold tracking-wide text-volt"
            >
              CHAT WITH SALES AI
            </button>
            <button
              type="button"
              onClick={onBookCallback}
              className="rounded-full bg-white/10 px-6 py-3 font-display text-sm font-bold tracking-wide text-white"
            >
              BOOK A CALLBACK
            </button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <h2 className="mb-3 text-center font-display text-3xl text-white sm:text-4xl">
          FEATURED BUILDS
        </h2>
        <p className="mb-10 text-center text-neutral-400">
          Real shop photos. Multi-angle tours. Order requests go straight to the VoltX inbox.
        </p>
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {featured.map((bike) => (
            <BikeCard key={bike.id} bike={bike} onTour={onTour} />
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-[#0d0d0d] px-4 py-16 sm:px-6">
        <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-3">
          {[
            ['Instant torque', 'Electric mid-drive power with no clutch drama and a quiet trail presence.'],
            ['Custom garage', 'Gold forks, upgraded packs, Renthal bars, and graphics built in-house.'],
            ['Inspected bikes', 'Every unit is photographed, checked, and ready before it leaves St. Louis.'],
          ].map(([title, copy]) => (
            <div key={title} className="rounded-2xl border border-line bg-panel p-6">
              <h3 className="font-display text-lg text-volt">{title}</h3>
              <p className="mt-2 text-neutral-400">{copy}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="font-display text-3xl text-white">FROM THE SHOP FLOOR</h2>
          <Link to="/gallery" className="text-volt hover:underline">
            View all {ALL_PHOTOS.length} photos
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {ALL_PHOTOS.slice(1, 9).map((photo) => (
            <img
              key={photo}
              src={bikeImage(photo)}
              alt={`VoltX shop photo ${photo}`}
              className="h-36 w-full rounded-xl object-cover sm:h-44"
            />
          ))}
        </div>
      </section>
    </>
  )
}
