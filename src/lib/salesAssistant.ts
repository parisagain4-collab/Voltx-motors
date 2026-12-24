import { BIKES, formatPrice, getBike, type Bike } from '../data/bikes'
import { ORDER_EMAIL } from './assets'

export const CALLBACK_SUBJECT = 'VoltX Motors — Callback Request'

export const CALLBACK_WINDOWS = [
  'ASAP / Next 15 min',
  'Today Morning',
  'Today Afternoon',
  'Tomorrow',
] as const

export type CallbackWindow = (typeof CALLBACK_WINDOWS)[number]

export type RiderExperience = 'beginner' | 'intermediate' | 'pro'
export type TerrainUse = 'trail' | 'track' | 'commute' | 'custom'
export type BudgetBand = 'entry' | 'mid' | 'premium' | 'flexible'
export type QualifyStep = 'experience' | 'terrain' | 'budget' | null

export type SalesContext = {
  experience?: RiderExperience
  terrain?: TerrainUse
  budget?: BudgetBand
  interestedBikeId?: string
  qualifyStep: QualifyStep
  lastIntent?: string
}

export type BikeRecommendation = {
  id: string
  name: string
  price: number
  priceLabel: string
  image: string
  highlights: string[]
  path: string
}

export type ChatTurn = {
  role: 'user' | 'assistant'
  text: string
}

export type SalesReply = {
  text: string
  chips: string[]
  bikes: BikeRecommendation[]
  openCallback: boolean
  callbackBikeId?: string
  context: SalesContext
  source: 'local' | 'proxy'
}

const DEFAULT_CHIPS = [
  'Help me pick a bike',
  'Compare Sur-Ron vs RFN',
  'Financing & trade-ins',
  'Shipping & pickup',
  'Book a callback',
]

const EXPERIENCE_CHIPS = ['I am a beginner', 'Intermediate rider', 'I am a pro']
const TERRAIN_CHIPS = ['Trail riding', 'Track / MX', 'Commute', 'Custom show build']
const BUDGET_CHIPS = ['Under $4,500', '$4,500–$5,500', '$5,500+', 'Flexible budget']

export function createSalesContext(): SalesContext {
  return { qualifyStep: null }
}

export function initialGreeting(): SalesReply {
  const context = createSalesContext()
  return {
    text: `Welcome to VoltX Motors in St. Louis. I am your sales concierge for Sur-Ron Light Bee X, RFN Warrior SX-E8, and custom electric dirt bikes. Stock Light Bee X starts at ${formatPrice(lowestPrice())}. I can help you pick a bike, compare models, talk financing or shipping, or book a callback.`,
    chips: DEFAULT_CHIPS,
    bikes: recommendBikes(context).slice(0, 2),
    openCallback: false,
    context,
    source: 'local',
  }
}

export function defaultSalesChips(): string[] {
  return DEFAULT_CHIPS
}

export function chipsFor(context: SalesContext): string[] {
  if (context.qualifyStep === 'experience') return [...EXPERIENCE_CHIPS, 'Book a callback']
  if (context.qualifyStep === 'terrain') return [...TERRAIN_CHIPS, 'Book a callback']
  if (context.qualifyStep === 'budget') return [...BUDGET_CHIPS, 'Book a callback']
  if (context.interestedBikeId) {
    const bike = getBike(context.interestedBikeId)
    return [
      bike ? `Tell me more about ${bike.name}` : 'Help me pick a bike',
      'Compare Sur-Ron vs RFN',
      'Financing & trade-ins',
      'Shipping & pickup',
      'Book a callback',
    ]
  }
  return DEFAULT_CHIPS
}

export function dealershipSystemPrompt(): string {
  const catalog = BIKES.map(
    (bike) =>
      `- ${bike.name} (${bike.id}): ${formatPrice(bike.price)}; ${bike.specs.motor}; ${bike.specs.battery}; ${bike.specs.topSpeed}; range ${bike.specs.range}; ${bike.specs.weight}. ${bike.desc}`,
  ).join('\n')

  return [
    'You are the VoltX Motors dealership sales concierge in St. Louis, Missouri.',
    'Help riders choose Sur-Ron Light Bee X, RFN Warrior SX-E8, and custom electric dirt bikes.',
    `Orders and callbacks go to ${ORDER_EMAIL}.`,
    'Use only the catalog below for prices and specs. Do not invent warranty lengths, street-legal claims, or unpublished hours.',
    'These bikes are sold as off-road / private-property machines unless the shop confirms a street kit and local rules.',
    'Qualify riders by experience (beginner/intermediate/pro), use case (trail/track/commute/custom show), and budget.',
    'Handle price objections with value, entry models, and an invitation to book a callback. Never promise a discount.',
    'Keep replies concise, confident, and helpful. Offer a callback for deposits, trade-ins, test rides, and exact freight quotes.',
    'Catalog:',
    catalog,
  ].join('\n')
}

export function replyLocally(message: string, context: SalesContext): SalesReply {
  const text = message.trim()
  const lower = text.toLowerCase()
  const next = absorbSignals(lower, { ...context })

  if (wantsCallback(lower)) {
    const bike = next.interestedBikeId ? getBike(next.interestedBikeId) : undefined
    return finish(next, {
      text: bike
        ? `Happy to set that up. I opened a callback form for the ${bike.name}. Share your name, phone, and a window that works, and the St. Louis team will call you.`
        : 'Happy to set that up. I opened a callback form — share your name, phone, preferred window, and the bike you have in mind. The St. Louis team will call you to cover pricing, a test ride, or a custom build.',
      openCallback: true,
      callbackBikeId: next.interestedBikeId,
      lastIntent: 'callback',
    })
  }

  if (isPickRequest(lower) || (next.qualifyStep && isQualifyAnswer(lower, next.qualifyStep))) {
    return qualifyOrRecommend(lower, next)
  }

  if (isCompare(lower)) {
    return finish(next, {
      text: compareScript(),
      bikes: bikesByIds(['light-bee-x-black', 'rfn-warrior', 'orange-performance']),
      lastIntent: 'compare',
    })
  }

  const named = matchBike(lower)
  if (named) {
    next.interestedBikeId = named.id
    return finish(next, {
      text: bikePitch(named),
      bikes: [toRecommendation(named), ...similarBikes(named).slice(0, 1)],
      lastIntent: 'bike',
    })
  }

  if (isRangeBattery(lower)) {
    return finish(next, {
      text: rangeScript(),
      bikes: bikesByIds(['light-bee-x-black', 'ko-moto-black', 'custom-garage']),
      lastIntent: 'range',
    })
  }

  if (isStreetLegal(lower)) {
    return finish(next, {
      text: streetScript(),
      bikes: bikesByIds(['white-red-custom', 'light-bee-x-black', 'rfn-warrior']),
      lastIntent: 'street',
    })
  }

  if (isFinancing(lower)) {
    return finish(next, {
      text: financingScript(),
      lastIntent: 'financing',
      openCallback: /call|callback|phone/.test(lower),
    })
  }

  if (isPriceObjection(lower)) {
    return finish(next, {
      text: objectionScript(lower, next),
      bikes: bikesByIds(entryBikeIds(next)),
      lastIntent: 'objection',
    })
  }

  if (isWarranty(lower)) {
    return finish(next, {
      text: warrantyScript(),
      lastIntent: 'warranty',
    })
  }

  if (isShipping(lower)) {
    return finish(next, {
      text: shippingScript(),
      lastIntent: 'shipping',
    })
  }

  if (isHoursOrTurnaround(lower)) {
    return finish(next, {
      text: hoursScript(),
      lastIntent: 'hours',
      openCallback: /test ride|visit|come in|hours/.test(lower),
    })
  }

  if (isCustom(lower)) {
    return finish(next, {
      text: customScript(),
      bikes: bikesByIds(['ko-moto-black', 'orange-performance', 'custom-garage']),
      lastIntent: 'custom',
    })
  }

  if (isPriceAsk(lower)) {
    return finish(next, {
      text: pricingScript(),
      bikes: bikesByIds(['light-bee-x-black', 'rfn-warrior', 'orange-performance']),
      lastIntent: 'pricing',
    })
  }

  if (isGreeting(lower)) {
    return finish(next, {
      text: `Hey rider. Stock Light Bee X starts at ${formatPrice(4299)}, the RFN Warrior SX-E8 is ${formatPrice(4799)}, and custom builds run up to ${formatPrice(7200)}. Tell me how you ride, or tap Help me pick a bike.`,
      bikes: recommendBikes(next).slice(0, 2),
      lastIntent: 'greeting',
    })
  }

  if (isOrder(lower)) {
    return finish(next, {
      text: `You can add any bike to the cart or open its detail page to send an order request. Those requests go to ${ORDER_EMAIL}. If you want a person to walk you through deposit, freight, or a custom quote, book a callback and we will call you.`,
      lastIntent: 'order',
    })
  }

  const recs = recommendBikes(next)
  return finish(next, {
    text: `I can help with model comparisons, range and batteries, street-kit questions, financing, shipping from St. Louis, or a callback. Stock Light Bee X starts at ${formatPrice(4299)}. Tell me your experience, terrain, or budget and I will narrow the lineup.`,
    bikes: recs.slice(0, 2),
    lastIntent: 'fallback',
  })
}

export async function replyWithAssistant(
  message: string,
  context: SalesContext,
  history: ChatTurn[],
): Promise<SalesReply> {
  const local = replyLocally(message, context)
  const proxyUrl = import.meta.env.VITE_AI_PROXY_URL?.trim()
  if (!proxyUrl) return local

  try {
    const proxyText = await askProxy(proxyUrl, message, local.context, history)
    if (!proxyText) return local
    return { ...local, text: proxyText, source: 'proxy' }
  } catch {
    return local
  }
}

async function askProxy(
  url: string,
  message: string,
  context: SalesContext,
  history: ChatTurn[],
): Promise<string | null> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), 8000)

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        system: dealershipSystemPrompt(),
        context,
        messages: [...history, { role: 'user', text: message }],
        catalog: BIKES.map((bike) => ({
          id: bike.id,
          name: bike.name,
          price: bike.price,
          specs: bike.specs,
        })),
      }),
    })

    if (!response.ok) return null
    const payload: unknown = await response.json()
    return extractProxyText(payload)
  } finally {
    window.clearTimeout(timer)
  }
}

function extractProxyText(payload: unknown): string | null {
  if (typeof payload === 'string' && payload.trim()) return payload.trim()
  if (!payload || typeof payload !== 'object') return null
  const data = payload as Record<string, unknown>
  for (const key of ['reply', 'text', 'message', 'content']) {
    const value = data[key]
    if (typeof value === 'string' && value.trim()) return value.trim()
  }
  const choices = data.choices
  if (Array.isArray(choices) && choices[0] && typeof choices[0] === 'object') {
    const first = choices[0] as Record<string, unknown>
    const message = first.message
    if (message && typeof message === 'object') {
      const content = (message as Record<string, unknown>).content
      if (typeof content === 'string' && content.trim()) return content.trim()
    }
    if (typeof first.text === 'string' && first.text.trim()) return first.text.trim()
  }
  return null
}

function qualifyOrRecommend(lower: string, context: SalesContext): SalesReply {
  const next = { ...context }
  const parsedExperience = parseExperience(lower)
  const parsedTerrain = parseTerrain(lower)
  const parsedBudget = parseBudget(lower)

  if (parsedExperience) next.experience = parsedExperience
  if (parsedTerrain) next.terrain = parsedTerrain
  if (parsedBudget) next.budget = parsedBudget

  if (!next.experience) {
    next.qualifyStep = 'experience'
    return finish(next, {
      text: 'Let’s match you to the right bike. How much riding experience do you have — beginner, intermediate, or pro?',
      lastIntent: 'qualify',
    })
  }

  if (!next.terrain) {
    next.qualifyStep = 'terrain'
    return finish(next, {
      text: `Got it — ${labelExperience(next.experience)}. Where will you ride most: trails, track / MX, commute, or a custom show build?`,
      lastIntent: 'qualify',
    })
  }

  if (!next.budget) {
    next.qualifyStep = 'budget'
    return finish(next, {
      text: `Perfect. ${capitalize(labelTerrain(next.terrain))} it is. What budget should I stay inside — under $4,500, $4,500–$5,500, $5,500+, or flexible?`,
      lastIntent: 'qualify',
    })
  }

  next.qualifyStep = null
  const recs = recommendBikes(next)
  const lead = recs[0]
  if (lead) next.interestedBikeId = lead.id

  return finish(next, {
    text: recommendationScript(next, recs),
    bikes: recs,
    lastIntent: 'recommend',
  })
}

function absorbSignals(lower: string, context: SalesContext): SalesContext {
  const next = { ...context }
  const experience = parseExperience(lower)
  const terrain = parseTerrain(lower)
  const budget = parseBudget(lower)
  if (experience) next.experience = experience
  if (terrain) next.terrain = terrain
  if (budget) next.budget = budget
  if (!isCompare(lower)) {
    const bike = matchBike(lower)
    if (bike) next.interestedBikeId = bike.id
  }
  return next
}

function finish(
  context: SalesContext,
  partial: {
    text: string
    bikes?: BikeRecommendation[]
    openCallback?: boolean
    callbackBikeId?: string
    lastIntent?: string
  },
): SalesReply {
  const next = { ...context, lastIntent: partial.lastIntent ?? context.lastIntent }
  return {
    text: partial.text,
    chips: chipsFor(next),
    bikes: partial.bikes ?? [],
    openCallback: Boolean(partial.openCallback),
    callbackBikeId: partial.callbackBikeId ?? next.interestedBikeId,
    context: next,
    source: 'local',
  }
}

function recommendBikes(context: SalesContext): BikeRecommendation[] {
  const scored = BIKES.map((bike) => ({ bike, score: scoreBike(bike, context) }))
    .sort((a, b) => b.score - a.score || a.bike.price - b.bike.price)
    .slice(0, 3)
    .map((entry) => toRecommendation(entry.bike))
  return scored
}

function scoreBike(bike: Bike, context: SalesContext): number {
  let score = 10
  const stock = bike.category.includes('stock')
  const custom = bike.category.includes('custom')
  const rfn = bike.category.includes('rfn')

  if (context.experience === 'beginner') {
    score += stock ? 8 : 0
    score += bike.price <= 4499 ? 6 : 0
    score -= bike.price >= 6000 ? 8 : 0
  }
  if (context.experience === 'intermediate') {
    score += rfn || bike.id === 'blue-shop-edition' || bike.id === 'fox-blue-yellow' ? 6 : 0
    score += bike.price >= 4499 && bike.price <= 5299 ? 4 : 0
  }
  if (context.experience === 'pro') {
    score += custom ? 6 : 0
    score += bike.price >= 5299 ? 5 : 0
  }

  if (context.terrain === 'trail') {
    score += stock || bike.id === 'fox-blue-yellow' || bike.id === 'blue-shop-edition' ? 5 : 0
  }
  if (context.terrain === 'track') {
    score += ['ko-moto-black', 'orange-performance', 'black-yellow-ultra', 'rfn-warrior'].includes(
      bike.id,
    )
      ? 7
      : 0
  }
  if (context.terrain === 'commute') {
    score += ['white-red-custom', 'light-bee-x-black', 'light-bee-x-grey'].includes(bike.id) ? 6 : 0
  }
  if (context.terrain === 'custom') {
    score += custom ? 8 : 0
    score += bike.price >= 5299 ? 3 : 0
  }

  if (context.budget === 'entry') {
    score += bike.price <= 4499 ? 10 : 0
    score -= bike.price > 4799 ? 8 : 0
  }
  if (context.budget === 'mid') {
    score += bike.price >= 4499 && bike.price <= 5499 ? 10 : 0
    score -= bike.price > 6499 ? 6 : 0
  }
  if (context.budget === 'premium') {
    score += bike.price >= 5299 ? 10 : 0
  }

  if (bike.badge === 'Best Seller') score += 2
  return score
}

function toRecommendation(bike: Bike): BikeRecommendation {
  return {
    id: bike.id,
    name: bike.name,
    price: bike.price,
    priceLabel: formatPrice(bike.price),
    image: bike.images[0] ?? '',
    highlights: [
      bike.specs.topSpeed,
      `${bike.specs.range} range`,
      bike.specs.battery,
      bike.badge ?? bike.tags[0] ?? 'VoltX',
    ],
    path: `/bikes/${bike.id}`,
  }
}

function bikesByIds(ids: string[]): BikeRecommendation[] {
  return ids
    .map((id) => getBike(id))
    .filter((bike): bike is Bike => Boolean(bike))
    .map(toRecommendation)
}

function similarBikes(bike: Bike): BikeRecommendation[] {
  return BIKES.filter((entry) => entry.id !== bike.id)
    .sort((a, b) => Math.abs(a.price - bike.price) - Math.abs(b.price - bike.price))
    .slice(0, 2)
    .map(toRecommendation)
}

function entryBikeIds(context: SalesContext): string[] {
  if (context.budget === 'premium') return ['ko-moto-black', 'orange-performance', 'light-bee-x-black']
  return ['light-bee-x-black', 'silver-yellow-light-bee', 'light-bee-x-grey']
}

function matchBike(lower: string): Bike | undefined {
  const ranked = [...BIKES].sort((a, b) => b.name.length - a.name.length)
  const named = ranked.find((bike) => lower.includes(bike.name.toLowerCase()))
  if (named) return named

  const aliases: Array<[string, string]> = [
    ['garage', 'custom-garage'],
    ['showa', 'custom-garage'],
    ['orange performance', 'orange-performance'],
    ['orange', 'orange-performance'],
    ['ko moto', 'ko-moto-black'],
    ['komoto', 'ko-moto-black'],
    ['warrior', 'rfn-warrior'],
    ['sx-e8', 'rfn-warrior'],
    ['rfn', 'rfn-warrior'],
    ['white & red', 'white-red-custom'],
    ['white and red', 'white-red-custom'],
    ['street custom', 'white-red-custom'],
    ['purple', 'purple-accent'],
    ['fox', 'fox-blue-yellow'],
    ['ultra', 'black-yellow-ultra'],
    ['blue shop', 'blue-shop-edition'],
    ['shop edition', 'blue-shop-edition'],
    ['silver', 'silver-yellow-light-bee'],
    ['grey', 'light-bee-x-grey'],
    ['gray', 'light-bee-x-grey'],
    ['light bee x black', 'light-bee-x-black'],
    ['stealth', 'light-bee-x-black'],
  ]

  for (const [alias, id] of aliases) {
    if (lower.includes(alias)) return getBike(id)
  }

  if (lower.includes('light bee') || lower.includes('surron') || lower.includes('sur-ron') || lower.includes('sur ron')) {
    return getBike('light-bee-x-black')
  }

  return undefined
}

function bikePitch(bike: Bike): string {
  return `${bike.name} is ${formatPrice(bike.price)}. ${bike.desc} Specs: ${bike.specs.motor}, ${bike.specs.battery}, ${bike.specs.topSpeed}, ${bike.specs.range} range, ${bike.specs.weight}. Open the detail page for the photo tour, add it to the cart, or book a callback if you want the shop to hold one.`
}

function recommendationScript(context: SalesContext, recs: BikeRecommendation[]): string {
  const profile = [
    context.experience ? labelExperience(context.experience) : null,
    context.terrain ? labelTerrain(context.terrain) : null,
    context.budget ? labelBudget(context.budget) : null,
  ]
    .filter(Boolean)
    .join(', ')

  const lines = recs.map(
    (bike) => `${bike.name} at ${bike.priceLabel} — ${bike.highlights.slice(0, 3).join(', ')}`,
  )

  return `Based on ${profile || 'what you shared'}, these are the strongest fits on the floor right now:\n${lines.join('\n')}\nOpen a card for the full tour, add a bike to the cart, or book a callback if you want the team to confirm availability.`
}

function compareScript(): string {
  const lightBee = getBike('light-bee-x-black')
  const rfn = getBike('rfn-warrior')
  const custom = getBike('orange-performance')
  return [
    `Here is the straight dealership comparison.`,
    `${lightBee?.name ?? 'Sur-Ron Light Bee X'} starts at ${formatPrice(lightBee?.price ?? 4299)} with a ${lightBee?.specs.motor}, ${lightBee?.specs.battery} pack, ${lightBee?.specs.topSpeed}, ${lightBee?.specs.range} range, and ${lightBee?.specs.weight}. It is the flickable trail bike most riders already know.`,
    `${rfn?.name ?? 'RFN Warrior SX-E8'} is ${formatPrice(rfn?.price ?? 4799)} with a ${rfn?.specs.motor}, ${rfn?.specs.battery} battery, ${rfn?.specs.topSpeed}, ${rfn?.specs.range} range, and ${rfn?.specs.weight}. Stronger stance, digital display, and a serious Sur-Ron alternative.`,
    `Custom builds start around ${formatPrice(4699)} and run to ${formatPrice(7200)}. The ${custom?.name ?? 'Custom Orange Performance'} is ${formatPrice(custom?.price ?? 6499)} with tuned 72V power, Renthal bars, and Acerbis guards.`,
    `If you want the lightest, most proven trail bike, start with Light Bee X. If you want a heavier, more aggressive package, look at the Warrior. If you want a one-off, we build it in St. Louis.`,
  ].join(' ')
}

function rangeScript(): string {
  return `Stock Light Bee X bikes use a 60V 40Ah pack and are listed at about 50 miles of range, depending on rider weight, terrain, and throttle. RFN Warrior SX-E8 is also listed around 50 miles. Higher-power customs such as the KO Moto Black (72V, about 45 miles) and Custom Garage Build (about 42 miles) trade some range for speed. Packs are upgradeable — we quote larger or 72V batteries per bike. Charge time depends on the pack and charger; plan on a few hours with the included charger, and we will confirm the exact charger that ships with your unit. Ask about a spare pack if you ride long trail days.`
}

function streetScript(): string {
  return `VoltX sells these as off-road / private-property electric dirt bikes. Street legality depends on your state, local rules, and whether a lighting, mirror, and plate kit is installed and registered. The White & Red Street Custom is styled for the street, but it is still not automatically road-legal. Tell us where you ride and we will talk through a street kit, or keep it trail-only. Book a callback if you want the shop to confirm what is realistic in your area.`
}

function financingScript(): string {
  return `We can talk payment plans, deposits, and trade-ins. Financing is confirmed by the shop after you inquire — use the contact form or book a callback and we will walk through options for the bike you want. A deposit holds a unit once availability is confirmed. Trade-in value depends on the bike you are bringing in; send photos and details on the callback and we will give you a straight number. I cannot quote a monthly payment from the website, but the team can.`
}

function objectionScript(lower: string, context: SalesContext): string {
  const entry = getBike('light-bee-x-black')
  const grey = getBike('light-bee-x-grey')
  const silver = getBike('silver-yellow-light-bee')
  const value = `A stock Light Bee X is a complete 60V trail bike — mid-drive torque, about 45 mph, about 50 miles — inspected in St. Louis before it ships. You are paying for a real shop bike, not a mystery crate.`

  if (/discount|negotiat|deal|cheaper price|best price/.test(lower)) {
    return `${value} Listed prices are the shop prices: ${entry?.name} ${formatPrice(entry?.price ?? 4299)}, ${silver?.name} ${formatPrice(silver?.price ?? 4299)}, ${grey?.name} ${formatPrice(grey?.price ?? 4399)}. I cannot cut a number in chat, but I can book a callback so the team can talk availability, freight, and any current package. If you need the lowest entry point, start with the ${formatPrice(4299)} Light Bee X units.`
  }

  if (/too expensive|can't afford|cannot afford|out of budget|pricey/.test(lower)) {
    return `I hear you. ${value} The most accessible bikes on the floor are ${entry?.name} and ${silver?.name} at ${formatPrice(4299)}. If a custom 72V build is more than you want to spend, a stock Light Bee X keeps the same trail platform without the show-bike extras. Book a callback and we can also talk payment-plan options.`
  }

  if (/cheaper|less expensive|budget option|entry/.test(lower)) {
    return `The entry path is a stock Sur-Ron Light Bee X at ${formatPrice(4299)}. ${silver?.name} and ${entry?.name} are the lowest listed prices, with ${grey?.name} at ${formatPrice(grey?.price ?? 4399)}. Those keep the same 60V platform without custom-build cost. Want me to open one of those, or book a callback?`
  }

  return `${value} If budget is the concern, we start at ${formatPrice(4299)}. Tell me the number you want to stay under${context.budget ? '' : ', or tap a budget chip,'} and I will keep the recommendations inside it.`
}

function warrantyScript(): string {
  return `Warranty coverage can differ between a stock Light Bee X, an RFN Warrior, and a VoltX custom with aftermarket parts, so the shop confirms the current terms on the bike you choose. We support maintenance and spare parts from St. Louis — packs, chargers, brakes, bars, and wear items. If something needs a closer look after delivery, email ${ORDER_EMAIL} or book a callback and we will route you to the right person.`
}

function shippingScript(): string {
  return `VoltX Motors is based in St. Louis, Missouri. Local pickup is available once the bike is inspected and your order is confirmed. Nationwide freight is arranged after the order request; timing depends on the bike, crate, and your ZIP code, so we confirm the delivery window instead of guessing in chat. Share your city on a callback or the contact form and we will quote pickup versus freight.`
}

function hoursScript(): string {
  return `Test rides and shop visits are scheduled with the St. Louis team rather than walk-in only, so we can have the right bike ready. Custom build turnaround depends on parts — gold forks, packs, bars, and graphics — and is quoted per build. Book a callback with a window that works and we will confirm hours, a test-ride slot, or a custom timeline.`
}

function customScript(): string {
  return `Customs are a VoltX specialty: gold forks, upgraded batteries, Renthal bars, Acerbis guards, and graphics. Current floor examples include the KO Moto Black Custom at ${formatPrice(5299)}, Custom Orange Performance at ${formatPrice(6499)}, and the Custom Garage Build at ${formatPrice(7200)}. If you want something unique, tell me the look and power you want, or book a callback so the shop can quote turnaround.`
}

function pricingScript(): string {
  return `Current listed pricing: stock Sur-Ron Light Bee X from ${formatPrice(4299)}, RFN Warrior SX-E8 at ${formatPrice(4799)}, and custom builds from about ${formatPrice(4699)} up to ${formatPrice(7200)}. Every price on the site is the bike’s listed shop price. Freight, a street kit, or extra battery work is quoted separately. I can narrow this by budget if you tell me the range you want to stay in.`
}

function lowestPrice(): number {
  return Math.min(...BIKES.map((bike) => bike.price))
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function parseExperience(lower: string): RiderExperience | undefined {
  if (/\b(beginner|newbie|new rider|first bike|never ridden|no experience)\b/.test(lower)) {
    return 'beginner'
  }
  if (/\b(intermediate|some experience|weekend rider)\b/.test(lower)) return 'intermediate'
  if (/\b(pro|expert|advanced|experienced|raced|racing)\b/.test(lower)) return 'pro'
  return undefined
}

function parseTerrain(lower: string): TerrainUse | undefined {
  if (/\b(custom show|show build|show bike|one[- ]off)\b/.test(lower) || lower.includes('custom show')) {
    return 'custom'
  }
  if (/\b(track|motocross|\bmx\b|race)\b/.test(lower)) return 'track'
  if (/\b(commute|city|around town|urban)\b/.test(lower) || /\bstreet(?![- ]legal)/.test(lower)) {
    return 'commute'
  }
  if (/\b(trail|woods|off[- ]road|dirt|singletrack)\b/.test(lower)) return 'trail'
  return undefined
}

function parseBudget(lower: string): BudgetBand | undefined {
  if (/\b(flexible|not sure|any budget|open budget)\b/.test(lower)) return 'flexible'
  if (/under\s*\$?\s*4,?500|under\s*5k|less than\s*\$?\s*4,?500|\$4,?500 or less/.test(lower)) {
    return 'entry'
  }
  if (/5,?500\+|\$5,?500\+|over\s*\$?\s*5,?500|6k|7k|premium budget/.test(lower)) return 'premium'
  if (/4,?500\s*[–-]\s*\$?\s*5,?500|around\s*\$?\s*5,?000|mid budget|\$4,?500/.test(lower)) {
    return 'mid'
  }

  const amount = lower.match(/\$?\s*(\d{1,2},?\d{3}|\d{4,5})/)
  if (amount) {
    const value = Number(amount[1]?.replace(',', ''))
    if (value > 0 && value < 4500) return 'entry'
    if (value >= 4500 && value <= 5500) return 'mid'
    if (value > 5500 && value < 20000) return 'premium'
  }
  return undefined
}

function labelExperience(value: RiderExperience): string {
  if (value === 'beginner') return 'beginner rider'
  if (value === 'intermediate') return 'intermediate rider'
  return 'pro rider'
}

function labelTerrain(value: TerrainUse): string {
  if (value === 'trail') return 'trail riding'
  if (value === 'track') return 'track / MX'
  if (value === 'commute') return 'commute use'
  return 'a custom show build'
}

function labelBudget(value: BudgetBand): string {
  if (value === 'entry') return 'under $4,500'
  if (value === 'mid') return '$4,500–$5,500'
  if (value === 'premium') return '$5,500+'
  return 'a flexible budget'
}

function wantsCallback(lower: string): boolean {
  return /\b(callback|call me|call back|phone call|book a call|test ride|schedule a call|talk to (a |someone|sales)|speak to)\b/.test(
    lower,
  ) || lower.includes('book a callback')
}

function isPickRequest(lower: string): boolean {
  return /help me pick|which bike|recommend|what should i (buy|get)|pick a bike|find (me )?a bike/.test(
    lower,
  )
}

function isQualifyAnswer(lower: string, step: QualifyStep): boolean {
  if (step === 'experience') return Boolean(parseExperience(lower))
  if (step === 'terrain') return Boolean(parseTerrain(lower))
  if (step === 'budget') return Boolean(parseBudget(lower))
  return false
}

function isCompare(lower: string): boolean {
  return /compar|versus|\bvs\b|difference between|sur-ron vs|surron vs/.test(lower)
}

function isRangeBattery(lower: string): boolean {
  return /range|battery|charge time|charging|how far|upgradeable|spare pack|amp hour|40ah/.test(lower)
}

function isStreetLegal(lower: string): boolean {
  return /street legal|street-legal|road legal|street kit|license plate|register|off-road vs|off road/.test(
    lower,
  )
}

function isFinancing(lower: string): boolean {
  return /financ|payment plan|monthly|deposit|trade[- ]?in|pay over time|credit/.test(lower)
}

function isPriceObjection(lower: string): boolean {
  return /too expensive|cheaper|discount|negotiat|best price|can't afford|cannot afford|out of budget|pricey|less expensive/.test(
    lower,
  )
}

function isWarranty(lower: string): boolean {
  return /warrant|maintenance|spare part|service|repair|parts support/.test(lower)
}

function isShipping(lower: string): boolean {
  return /ship|deliver|freight|pickup|pick up|st\.? louis|missouri|how long.*(ship|deliver|freight)/.test(
    lower,
  )
}

function isHoursOrTurnaround(lower: string): boolean {
  return /hours|open today|test ride|turnaround|how long.*(build|custom)|visit|come in/.test(lower)
}

function isCustom(lower: string): boolean {
  return /custom|upgrade|gold fork|renthal|acerbis|showa/.test(lower)
}

function isPriceAsk(lower: string): boolean {
  return /price|cost|how much|pricing/.test(lower)
}

function isGreeting(lower: string): boolean {
  return /^(hi|hey|hello|yo|good (morning|afternoon|evening))\b/.test(lower)
}

function isOrder(lower: string): boolean {
  return /\b(order|buy|purchase|add to cart|checkout)\b/.test(lower)
}
