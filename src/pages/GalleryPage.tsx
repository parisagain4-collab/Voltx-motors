import { ALL_PHOTOS } from '../data/photos'
import { bikeImage } from '../lib/assets'

export function GalleryPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="text-center font-display text-3xl text-white sm:text-5xl">
        SHOP PHOTO GALLERY
      </h1>
      <p className="mx-auto mt-3 max-w-2xl text-center text-neutral-400">
        All {ALL_PHOTOS.length} real VoltX Motors photos — logo, stock Sur-Rons, RFN Warrior,
        and custom builds.
      </p>
      <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
        {ALL_PHOTOS.map((photo) => (
          <figure key={photo} className="overflow-hidden rounded-xl border border-line bg-panel">
            <img
              src={bikeImage(photo)}
              alt={`VoltX bike photo ${photo.replace('.jpg', '')}`}
              className={`h-44 w-full bg-black sm:h-52 ${photo === '1000813306.jpg' ? 'object-contain' : 'object-cover'}`}
              data-photo={photo}
            />
          </figure>
        ))}
      </div>
    </section>
  )
}
