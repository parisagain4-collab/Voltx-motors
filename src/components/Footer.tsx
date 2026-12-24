import { Link } from 'react-router-dom'
import { LOGO, ORDER_EMAIL } from '../lib/assets'

export function Footer({
  onOpenChat,
  onBookCallback,
}: {
  onOpenChat: () => void
  onBookCallback: () => void
}) {
  return (
    <footer className="mt-16 border-t border-line bg-[#080808] px-4 py-10 text-center sm:px-6">
      <img
        src={LOGO}
        alt="VoltX Motors"
        className="mx-auto mb-4 h-16 w-auto max-w-[260px] object-contain"
      />
      <p className="mt-2 text-neutral-500">
        © 2026 VoltX Motors • St. Louis, MO • Electric Dirt Bikes
      </p>
      <p className="mt-2 text-neutral-400">
        Orders & inquiries:{' '}
        <a className="text-volt hover:underline" href={`mailto:${ORDER_EMAIL}`}>
          {ORDER_EMAIL}
        </a>
      </p>
      <div className="mt-4 flex flex-wrap justify-center gap-5 text-sm text-neutral-400">
        <Link to="/bikes" className="hover:text-volt">
          Lineup
        </Link>
        <Link to="/gallery" className="hover:text-volt">
          Photo gallery
        </Link>
        <Link to="/contact" className="hover:text-volt">
          Contact
        </Link>
        <button type="button" onClick={onOpenChat} className="hover:text-volt">
          Sales AI
        </button>
        <button type="button" onClick={onBookCallback} className="hover:text-volt">
          Book a Callback
        </button>
      </div>
    </footer>
  )
}
