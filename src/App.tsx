import { useCallback, useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { IntroOverlay } from './components/IntroOverlay'
import { CartDrawer } from './components/CartDrawer'
import { ChatWidget } from './components/ChatWidget'
import { TourModal } from './components/TourModal'
import { HomePage } from './pages/HomePage'
import { BikesPage } from './pages/BikesPage'
import { BikeDetailPage } from './pages/BikeDetailPage'
import { GalleryPage } from './pages/GalleryPage'
import { AboutPage } from './pages/AboutPage'
import { ContactPage } from './pages/ContactPage'
import type { Bike } from './data/bikes'

export default function App() {
  const [cartOpen, setCartOpen] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [tourBike, setTourBike] = useState<Bike | null>(null)
  const [callbackSeed, setCallbackSeed] = useState<{ nonce: number; bikeId?: string } | null>(
    null,
  )

  const openChat = useCallback(() => setChatOpen(true), [])
  const openCallback = useCallback((bikeId?: string) => {
    setChatOpen(true)
    setCallbackSeed({ nonce: Date.now(), bikeId })
  }, [])

  return (
    <div className="min-h-screen bg-ink text-neutral-200">
      <IntroOverlay />
      <Header
        onOpenCart={() => setCartOpen(true)}
        onOpenChat={openChat}
        onBookCallback={() => openCallback()}
      />
      <main className="pb-24">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                onTour={setTourBike}
                onOpenChat={openChat}
                onBookCallback={() => openCallback()}
              />
            }
          />
          <Route path="/bikes" element={<BikesPage onTour={setTourBike} />} />
          <Route
            path="/bikes/:id"
            element={
              <BikeDetailPage
                onTour={setTourBike}
                onOpenChat={openChat}
                onBookCallback={openCallback}
              />
            }
          />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route
            path="/about"
            element={<AboutPage onOpenChat={openChat} onBookCallback={() => openCallback()} />}
          />
          <Route
            path="/contact"
            element={<ContactPage onOpenChat={openChat} onBookCallback={() => openCallback()} />}
          />
        </Routes>
      </main>
      <Footer onOpenChat={openChat} onBookCallback={() => openCallback()} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      <ChatWidget
        open={chatOpen}
        onToggle={() => setChatOpen((value) => !value)}
        callbackSeed={callbackSeed}
      />
      <TourModal
        key={tourBike?.id ?? 'closed'}
        bike={tourBike}
        onClose={() => setTourBike(null)}
      />
    </div>
  )
}
