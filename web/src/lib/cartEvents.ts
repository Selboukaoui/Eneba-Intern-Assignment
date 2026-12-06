export const cartUpdatedEvent = 'kuano:cart-updated'

export function notifyCartUpdated() {
  window.dispatchEvent(new Event(cartUpdatedEvent))
}
