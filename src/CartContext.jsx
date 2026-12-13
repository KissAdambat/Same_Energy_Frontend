import { useEffect, useMemo, useState } from 'react'
import { CartContext } from './cart-context'

const CART_STORAGE_KEY = 'sameenergy_cart'

function readCart() {
  try {
    const storedCart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]')
    return Array.isArray(storedCart) ? storedCart : []
  } catch (error) {
    console.error('Could not read the saved cart:', error)
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart)

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
    } catch (error) {
      console.error('Could not save the cart:', error)
    }
  }, [items])

  function addItem(item) {
    setItems((currentItems) => {
      const existingItem = currentItems.find(
        (entry) => entry.id === item.id && entry.variant === item.variant,
      )

      if (existingItem) {
        return currentItems.map((entry) =>
          entry === existingItem
            ? { ...entry, quantity: entry.quantity + item.quantity }
            : entry,
        )
      }

      return [...currentItems, item]
    })
  }

  function updateQuantity(id, variant, quantity) {
    setItems((currentItems) =>
      currentItems
        .map((item) =>
          item.id === id && item.variant === variant
            ? { ...item, quantity }
            : item,
        )
        .filter((item) => item.quantity > 0),
    )
  }

  function removeItem(id, variant) {
    setItems((currentItems) =>
      currentItems.filter(
        (item) => item.id !== id || item.variant !== variant,
      ),
    )
  }

  function clearCart() {
    setItems([])
  }

  const value = useMemo(
    () => ({ items, addItem, updateQuantity, removeItem, clearCart }),
    [items],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
