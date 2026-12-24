import type { PhotoFile } from './photos'

export type BikeCategory = 'surron' | 'rfn' | 'custom' | 'stock'

export type Bike = {
  id: string
  name: string
  price: number
  badge?: string
  category: BikeCategory[]
  tags: string[]
  images: PhotoFile[]
  desc: string
  specs: {
    motor: string
    battery: string
    topSpeed: string
    range: string
    weight: string
  }
}

export const BIKES: Bike[] = [
  {
    id: 'light-bee-x-black',
    name: 'Sur-Ron Light Bee X Black',
    price: 4299,
    badge: 'Best Seller',
    category: ['surron', 'stock'],
    tags: ['Sur-Ron', 'Light Bee X', 'Stock'],
    images: ['1000813309.jpg'],
    desc: 'The legendary Sur-Ron Light Bee X in stealth black. 60V system, instant torque, lightweight frame. Perfect for trails, urban hops, and backyard shredding.',
    specs: {
      motor: '60V mid-drive',
      battery: '60V 40Ah',
      topSpeed: '~45 mph',
      range: '~50 miles',
      weight: '~110 lb',
    },
  },
  {
    id: 'light-bee-x-grey',
    name: 'Sur-Ron Light Bee X Grey',
    price: 4399,
    category: ['surron', 'stock'],
    tags: ['Sur-Ron', 'Light Bee X', 'Stock'],
    images: ['1000813311.jpg'],
    desc: 'Factory grey Light Bee X, inspected and trail-ready. Quiet electric power with the same flickable chassis riders already know.',
    specs: {
      motor: '60V mid-drive',
      battery: '60V 40Ah',
      topSpeed: '~45 mph',
      range: '~50 miles',
      weight: '~110 lb',
    },
  },
  {
    id: 'silver-yellow-light-bee',
    name: 'Silver & Yellow Light Bee X',
    price: 4299,
    badge: 'Unboxed',
    category: ['surron', 'stock'],
    tags: ['Sur-Ron', 'Light Bee X', 'Stock'],
    images: ['1000813313.jpg'],
    desc: 'Silver and yellow Light Bee X shown with charger and accessories. A clean stock unit ready to leave the shop.',
    specs: {
      motor: '60V mid-drive',
      battery: '60V 40Ah',
      topSpeed: '~45 mph',
      range: '~50 miles',
      weight: '~110 lb',
    },
  },
  {
    id: 'purple-accent',
    name: 'Purple Accent Sur-Ron',
    price: 4499,
    category: ['surron', 'custom'],
    tags: ['Sur-Ron', 'Custom', 'Purple'],
    images: ['1000813310.jpg', '1000813921.jpg'],
    desc: 'Unique purple and green Sur-Ron with an eye-catching custom look and the same Light Bee X punch.',
    specs: {
      motor: '60V mid-drive',
      battery: '60V 40Ah',
      topSpeed: '~45 mph',
      range: '~50 miles',
      weight: '~112 lb',
    },
  },
  {
    id: 'fox-blue-yellow',
    name: 'FOX Blue & Yellow Sur-Ron',
    price: 4599,
    category: ['surron', 'custom'],
    tags: ['Sur-Ron', 'FOX', 'Custom'],
    images: ['1000813312.jpg'],
    desc: 'Blue and yellow Sur-Ron with FOX-style graphics, photographed on grass and ready for mixed terrain.',
    specs: {
      motor: '60V mid-drive',
      battery: '60V 40Ah',
      topSpeed: '~45 mph',
      range: '~50 miles',
      weight: '~112 lb',
    },
  },
  {
    id: 'white-red-custom',
    name: 'White & Red Street Custom',
    price: 4699,
    badge: 'Custom',
    category: ['surron', 'custom'],
    tags: ['Sur-Ron', 'Custom', 'Street'],
    images: ['1000813308.jpg'],
    desc: 'White and red Sur-Ron against the wall — a street-ready custom with sharp graphics and a planted stance.',
    specs: {
      motor: '60V mid-drive',
      battery: '60V 40Ah',
      topSpeed: '~47 mph',
      range: '~48 miles',
      weight: '~114 lb',
    },
  },
  {
    id: 'ko-moto-black',
    name: 'KO Moto Black Custom',
    price: 5299,
    badge: 'Upgraded',
    category: ['custom'],
    tags: ['Custom', 'KO Moto', 'Controller'],
    images: ['1000813905.jpg', '1000813904.jpg', '1000813907.jpg'],
    desc: 'Black custom build with red bars, KO Moto controller, and a closer look at the rear wheel and suspension. Built for riders who want more snap than stock.',
    specs: {
      motor: 'Upgraded mid-drive',
      battery: '72V pack',
      topSpeed: '~55 mph',
      range: '~45 miles',
      weight: '~118 lb',
    },
  },
  {
    id: 'custom-garage',
    name: 'Custom Garage Build',
    price: 7200,
    badge: 'Premium',
    category: ['surron', 'custom'],
    tags: ['Sur-Ron', 'Custom', 'SHOWA', 'GUTS'],
    images: [
      '1000813910.jpg',
      '1000813909.jpg',
      '1000813911.jpg',
      '1000813908.jpg',
      '1000813912.jpg',
    ],
    desc: 'One-of-a-kind garage build with gold SHOWA forks, GUTS seat, number plate, gold chain, and premium hardware. Showroom condition.',
    specs: {
      motor: 'Tuned 72V',
      battery: '72V performance pack',
      topSpeed: '~60 mph',
      range: '~42 miles',
      weight: '~120 lb',
    },
  },
  {
    id: 'rfn-warrior',
    name: 'RFN Warrior SX-E8',
    price: 4799,
    badge: 'New',
    category: ['rfn', 'stock'],
    tags: ['RFN', 'Warrior', 'SX-E8'],
    images: ['1000813914.jpg', '1000813913.jpg', '1000813916.jpg', '1000813917.jpg'],
    desc: 'RFN Warrior electric dirt bike. Powerful mid-drive, premium components, digital display, and aggressive styling. A strong alternative to Sur-Ron.',
    specs: {
      motor: 'Mid-drive SX-E8',
      battery: '60V / 72V class',
      topSpeed: '~50 mph',
      range: '~50 miles',
      weight: '~125 lb',
    },
  },
  {
    id: 'black-yellow-ultra',
    name: 'Black & Yellow Ultra',
    price: 4999,
    category: ['surron', 'custom'],
    tags: ['Sur-Ron', 'Ultra', 'Custom'],
    images: ['1000813981.jpg', '1000813982.jpg', '1000813980.jpg'],
    desc: 'Aggressive black and yellow build photographed at the shop. High-contrast graphics, ready for trails or street.',
    specs: {
      motor: '60V / 72V option',
      battery: 'Performance pack',
      topSpeed: '~50 mph',
      range: '~46 miles',
      weight: '~116 lb',
    },
  },
  {
    id: 'blue-shop-edition',
    name: 'Blue Shop Edition',
    price: 4599,
    badge: 'Shop Floor',
    category: ['surron', 'stock'],
    tags: ['Sur-Ron', 'Blue', 'Stock'],
    images: [
      '1000814021.jpg',
      '1000814024.jpg',
      '1000814022.jpg',
      '1000814023.jpg',
      '1000814020.jpg',
    ],
    desc: 'Sur-Ron Light Bee X in striking blue graphics. Full multi-angle shop set — stock configuration, ready to ride.',
    specs: {
      motor: '60V mid-drive',
      battery: '60V 40Ah',
      topSpeed: '~45 mph',
      range: '~50 miles',
      weight: '~110 lb',
    },
  },
  {
    id: 'orange-performance',
    name: 'Custom Orange Performance',
    price: 6499,
    badge: 'Custom Build',
    category: ['surron', 'custom'],
    tags: ['Sur-Ron', 'Custom', 'Renthal', 'Acerbis'],
    images: [
      '1000814107.jpg',
      '1000814108.jpg',
      '1000814109.jpg',
      '1000814110.jpg',
      '1000814111.jpg',
      '1000814112.jpg',
      '1000814113.jpg',
    ],
    desc: 'Fully customized Sur-Ron with gold forks, red seat, upgraded suspension, Acerbis handguards, Renthal bars, and custom orange graphics. Built for aggressive riding.',
    specs: {
      motor: 'Tuned 72V',
      battery: '72V performance pack',
      topSpeed: '~58 mph',
      range: '~44 miles',
      weight: '~119 lb',
    },
  },
]

export const CATEGORIES: { id: 'all' | BikeCategory; label: string }[] = [
  { id: 'all', label: 'All bikes' },
  { id: 'surron', label: 'Sur-Ron' },
  { id: 'rfn', label: 'RFN' },
  { id: 'custom', label: 'Custom' },
  { id: 'stock', label: 'Stock' },
]

export function getBike(id: string): Bike | undefined {
  return BIKES.find((bike) => bike.id === id)
}

export function formatPrice(price: number): string {
  return `$${price.toLocaleString('en-US')}`
}
