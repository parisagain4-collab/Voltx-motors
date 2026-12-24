import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { BIKES, CATEGORIES, type Bike, type BikeCategory } from '../data/bikes'
import { BikeCard } from '../components/BikeCard'

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'name'

export function BikesPage({ onTour }: { onTour: (bike: Bike) => void }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<'all' | BikeCategory>('all')
  const [sort, setSort] = useState<SortKey>('featured')

  const bikes = useMemo(() => {
    const filtered = BIKES.filter((bike) => {
      const matchesCategory = category === 'all' || bike.category.includes(category)
      const haystack = `${bike.name} ${bike.desc} ${bike.tags.join(' ')}`.toLowerCase()
      return matchesCategory && haystack.includes(query.trim().toLowerCase())
    })

    return [...filtered].sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price
      if (sort === 'price-desc') return b.price - a.price
      if (sort === 'name') return a.name.localeCompare(b.name)
      return 0
    })
  }, [query, category, sort])

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="text-center font-display text-3xl text-white sm:text-5xl">
        OUR ELECTRIC LINEUP
      </h1>
      <p className="mx-auto mt-3 max-w-2xl text-center text-neutral-400">
        Search, filter, and open a virtual tour. Every photo is a real VoltX bike.
      </p>

      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <label className="relative block w-full lg:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" size={18} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search Sur-Ron, RFN, custom..."
            className="w-full rounded-full border border-line bg-panel py-3 pl-10 pr-4 text-white outline-none focus:border-volt"
          />
        </label>
        <select
          value={sort}
          onChange={(event) => setSort(event.target.value as SortKey)}
          className="rounded-full border border-line bg-panel px-4 py-3 text-white"
        >
          <option value="featured">Featured</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="name">Name</option>
        </select>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {CATEGORIES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setCategory(item.id)}
            className={`rounded-full px-4 py-2 text-sm font-bold ${
              category === item.id
                ? 'bg-volt text-black'
                : 'border border-line bg-panel text-neutral-200'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <p className="mt-6 text-sm text-neutral-500">{bikes.length} bikes</p>
      <div className="mt-4 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {bikes.map((bike) => (
          <BikeCard key={bike.id} bike={bike} onTour={onTour} />
        ))}
      </div>
      {bikes.length === 0 && (
        <p className="mt-10 text-center text-neutral-400">No bikes match that search.</p>
      )}
    </section>
  )
}
