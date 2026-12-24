import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, ShoppingBag, X, Zap } from 'lucide-react'
import { LOGO } from '../lib/assets'
import { useCart } from '../context/CartContext'

const links = [
  { to: '/', label: 'Home' },
  { to: '/bikes', label: 'Bikes' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

export function Header({
  onOpenCart,
  onOpenChat,
  onBookCallback,
}: {
  onOpenCart: () => void
  onOpenChat: () => void
  onBookCallback: () => void
}) {
  const { count } = useCart()
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link to="/" className="flex min-w-0 items-center">
          <img
            src={LOGO}
            alt="VoltX Motors"
            className="h-10 w-auto max-w-[168px] object-contain sm:h-12 sm:max-w-[220px]"
          />
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `text-base font-semibold transition ${
                  isActive ? 'text-volt' : 'text-neutral-200 hover:text-volt'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <button
            type="button"
            onClick={onOpenChat}
            className="text-base font-semibold text-neutral-200 hover:text-volt"
          >
            Sales AI
          </button>
          <button
            type="button"
            onClick={onBookCallback}
            className="rounded-full bg-volt px-4 py-1.5 text-sm font-bold text-black hover:bg-volt-dim"
          >
            Book a Callback
          </button>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenCart}
            className="relative rounded-full border border-line bg-panel p-2 text-white hover:border-volt"
            aria-label="Open cart"
          >
            <ShoppingBag size={20} />
            {count > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-volt px-1 text-xs font-bold text-black">
                {count}
              </span>
            )}
          </button>
          <button
            type="button"
            className="rounded-full border border-line p-2 md:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-label="Toggle menu"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-line px-4 py-3 md:hidden">
          <div className="flex flex-col gap-3">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                className="text-lg font-semibold text-neutral-100"
              >
                {link.label}
              </NavLink>
            ))}
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                onOpenChat()
              }}
              className="flex items-center gap-2 text-left text-lg font-semibold text-volt"
            >
              <Zap size={18} /> Chat with Sales AI
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                onBookCallback()
              }}
              className="text-left text-lg font-semibold text-white"
            >
              Book a Callback
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
