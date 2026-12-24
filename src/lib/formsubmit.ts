import { FORMSUBMIT_URL, MAILTO, ORDER_EMAIL } from './assets'

export type InquiryPayload = {
  name: string
  email?: string
  phone?: string
  subject: string
  message: string
  bike?: string
  cart?: string
}

export type InquiryResult = {
  ok: boolean
  via: 'formsubmit' | 'mailto'
  error?: string
}

export async function sendInquiry(payload: InquiryPayload): Promise<InquiryResult> {
  const body = {
    name: payload.name,
    email: payload.email ?? '',
    phone: payload.phone ?? '',
    bike: payload.bike ?? '',
    cart: payload.cart ?? '',
    message: payload.message,
    _subject: payload.subject,
    _captcha: 'false',
    _template: 'table',
    _replyto: payload.email ?? '',
  }

  try {
    const response = await fetch(FORMSUBMIT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(body),
    })

    if (!response.ok) {
      throw new Error(`FormSubmit returned ${response.status}`)
    }

    return { ok: true, via: 'formsubmit' }
  } catch (error) {
    const mailto = buildMailto(payload)
    window.location.href = mailto
    return {
      ok: false,
      via: 'mailto',
      error: error instanceof Error ? error.message : 'Could not reach FormSubmit',
    }
  }
}

export function buildMailto(payload: InquiryPayload): string {
  const lines = [
    `Name: ${payload.name}`,
    payload.email ? `Email: ${payload.email}` : '',
    payload.phone ? `Phone: ${payload.phone}` : '',
    payload.bike ? `Bike: ${payload.bike}` : '',
    payload.cart ? `Cart:\n${payload.cart}` : '',
    '',
    payload.message,
  ].filter(Boolean)

  const params = new URLSearchParams({
    subject: payload.subject,
    body: lines.join('\n'),
  })

  return `${MAILTO}?${params.toString()}`
}

export function orderMailto(subject = 'VoltX Motors order'): string {
  return `${MAILTO}?subject=${encodeURIComponent(subject)}`
}

export { ORDER_EMAIL }
