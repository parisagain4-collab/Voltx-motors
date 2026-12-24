export function asset(path: string): string {
  const clean = path.replace(/^\.\//, '').replace(/^\//, '')
  return `./${clean}`
}

export function bikeImage(filename: string): string {
  return asset(`images/${filename}`)
}

export const LOGO = bikeImage('1000813306.jpg')
export const HERO = bikeImage('1000813910.jpg')
export const ORDER_EMAIL = 'Surronelectricbike048@gmail.com'
export const FORMSUBMIT_URL = `https://formsubmit.co/ajax/${ORDER_EMAIL}`
export const MAILTO = `mailto:${ORDER_EMAIL}`
