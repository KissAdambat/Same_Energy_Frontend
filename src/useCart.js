import { useContext } from 'react'
import { CartContext } from './cart-context'

export function getCartTotal(items) {
  let total = 0

  for (const item of items) {
    if (String(item.price ?? '').trim() === '') return null
    const price = Number(item.price)
    if (
      !Number.isFinite(price) ||
      !Number.isFinite(item.quantity) ||
      item.quantity <= 0
    ) {
      return null
    }
    total += price * item.quantity
  }

  return total
}

export function formatPrice(price) {
  return new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR',
  }).format(price)
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider.')
  }
  return context
}
