import { X } from 'lucide-react'
import { formatPrice } from '../data/bikes'
import { bikeImage } from '../lib/assets'
import { useCart } from '../context/CartContext'
import { InquiryForm } from './InquiryForm'

export function CartDrawer({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const { lines, subtotal, setQty, remove, clear } = useCart()

  if (!open) return null

  const cartSummary = lines
    .map((line) => `${line.qty} × ${line.bike.name} (${formatPrice(line.bike.price)})`)
    .join('\n')

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70" onClick={onClose}>
      <aside
        className="flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-line bg-[#111] p-5"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl text-white">Your order</h2>
          <button type="button" onClick={onClose} aria-label="Close cart">
            <X />
          </button>
        </div>

        {lines.length === 0 ? (
          <p className="text-neutral-400">Cart is empty. Add a bike from the lineup.</p>
        ) : (
          <div className="space-y-4">
            {lines.map((line) => (
              <div key={line.bike.id} className="flex gap-3 rounded-xl border border-line p-3">
                <img
                  src={bikeImage(line.bike.images[0])}
                  alt={line.bike.name}
                  className="h-16 w-20 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-white">{line.bike.name}</p>
                  <p className="text-volt">{formatPrice(line.bike.price)}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      className="h-7 w-7 rounded bg-neutral-800"
                      onClick={() => setQty(line.bike.id, line.qty - 1)}
                    >
                      −
                    </button>
                    <span>{line.qty}</span>
                    <button
                      type="button"
                      className="h-7 w-7 rounded bg-neutral-800"
                      onClick={() => setQty(line.bike.id, line.qty + 1)}
                    >
                      +
                    </button>
                    <button
                      type="button"
                      className="ml-auto text-sm text-neutral-400 hover:text-white"
                      onClick={() => remove(line.bike.id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
            <p className="font-display text-2xl text-volt">
              Subtotal {formatPrice(subtotal)}
            </p>
            <InquiryForm
              subject="VoltX Motors cart order"
              cart={cartSummary}
              submitLabel="Send order request"
              onSuccess={clear}
            />
          </div>
        )}
      </aside>
    </div>
  )
}
