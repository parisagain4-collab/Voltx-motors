import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { BIKES, type Bike } from '../data/bikes'

export type CartItem = {
  bikeId: string
  qty: number
}

type CartContextValue = {
  items: CartItem[]
  count: number
  subtotal: number
  add: (bikeId: string) => void
  remove: (bikeId: string) => void
  setQty: (bikeId: string, qty: number) => void
  clear: () => void
  lines: { bike: Bike; qty: number }[]
}

const CartContext = createContext<CartContextValue | null>(null)
const STORAGE_KEY = 'voltx-cart'

function readStored(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as CartItem[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() =>
    typeof window === 'undefined' ? [] : readStored(),
  )

  const persist = useCallback((next: CartItem[]) => {
    setItems(next)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  }, [])

  const add = useCallback(
    (bikeId: string) => {
      persist(
        items.some((item) => item.bikeId === bikeId)
          ? items.map((item) =>
              item.bikeId === bikeId ? { ...item, qty: item.qty + 1 } : item,
            )
          : [...items, { bikeId, qty: 1 }],
      )
    },
    [items, persist],
  )

  const remove = useCallback(
    (bikeId: string) => {
      persist(items.filter((item) => item.bikeId !== bikeId))
    },
    [items, persist],
  )

  const setQty = useCallback(
    (bikeId: string, qty: number) => {
      if (qty <= 0) {
        persist(items.filter((item) => item.bikeId !== bikeId))
        return
      }
      persist(items.map((item) => (item.bikeId === bikeId ? { ...item, qty } : item)))
    },
    [items, persist],
  )

  const clear = useCallback(() => persist([]), [persist])

  const lines = useMemo(
    () =>
      items
        .map((item) => {
          const bike = BIKES.find((entry) => entry.id === item.bikeId)
          return bike ? { bike, qty: item.qty } : null
        })
        .filter((line): line is { bike: Bike; qty: number } => Boolean(line)),
    [items],
  )

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count: items.reduce((sum, item) => sum + item.qty, 0),
      subtotal: lines.reduce((sum, line) => sum + line.bike.price * line.qty, 0),
      add,
      remove,
      setQty,
      clear,
      lines,
    }),
    [items, lines, add, remove, setQty, clear],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
