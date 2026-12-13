import { useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import defaultAvatar from './assets/profile-pictures/default.svg'
import { formatPrice, getCartTotal, useCart } from './useCart'

export default function Header() {
  const navigate = useNavigate()
  const { items, updateQuantity, removeItem, clearCart } = useCart()
  const [authenticatedEmail, setAuthenticatedEmail] = useState(() =>
    localStorage.getItem('sameenergy_user_email') || '',
  )
  const [profileRevision, setProfileRevision] = useState(0)
  const [cartOpen, setCartOpen] = useState(false)
  const itemCount = items.reduce((total, item) => total + item.quantity, 0)
  const cartTotal = getCartTotal(items)

  useEffect(() => {
    const updateAuthentication = () => {
      setAuthenticatedEmail(localStorage.getItem('sameenergy_user_email') || '')
      setProfileRevision((revision) => revision + 1)
    }

    window.addEventListener('sameenergy:auth-change', updateAuthentication)
    return () =>
      window.removeEventListener('sameenergy:auth-change', updateAuthentication)
  }, [])

  useEffect(() => {
    if (!cartOpen) return undefined

    function closeOnEscape(event) {
      if (event.key === 'Escape') setCartOpen(false)
    }

    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [cartOpen])

  return (
    <header>
      <div className="logo">SAMEENERGY</div>
      <nav>
        <NavLink to="/">HOME</NavLink>
        <NavLink to="/shop">SHOP</NavLink>
        <NavLink to="/brands">BRANDS</NavLink>
        <NavLink to="/about">ABOUT</NavLink>
        <NavLink to="/contact">CONTACT</NavLink>
        {authenticatedEmail ? (
          <NavLink
            to="/profile"
            className="profile-link"
            aria-label={`Account: ${authenticatedEmail}`}
            title={authenticatedEmail}
          >
            <img
              key={profileRevision}
              className="profile-avatar"
              src={
                localStorage.getItem(
                  `sameenergy_profile_picture:${authenticatedEmail}`,
                ) || defaultAvatar
              }
              alt={`Profile picture for ${authenticatedEmail}`}
              onError={(event) => {
                event.currentTarget.src = defaultAvatar
              }}
            />
          </NavLink>
        ) : (
          <NavLink to="/login">LOGIN</NavLink>
        )}
      </nav>
      <div className="header-actions">
        <button
          className="cart"
          type="button"
          aria-expanded={cartOpen}
          aria-haspopup="dialog"
          onClick={() => setCartOpen(true)}
        >
          CART ({itemCount})
        </button>
      </div>
      {cartOpen && (
        <div
          className="cart-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setCartOpen(false)
          }}
        >
          <section
            className="cart-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
          >
            <div className="cart-dialog__header">
              <h2 id="cart-title">YOUR CART</h2>
              <div className="cart-dialog__actions">
                {items.length > 0 && (
                  <button
                    className="cart-dialog__clear"
                    type="button"
                    onClick={clearCart}
                  >
                    CLEAR CART
                  </button>
                )}
                <button
                  className="cart-dialog__close"
                  type="button"
                  aria-label="Close cart"
                  onClick={() => setCartOpen(false)}
                >
                  ×
                </button>
              </div>
            </div>
            {items.length === 0 ? (
              <p className="cart-empty">Your cart is empty.</p>
            ) : (
              <>
                <ul className="cart-items">
                  {items.map((item) => (
                    <li
                      className="cart-item"
                      key={`${item.id}-${item.variant}`}
                    >
                      {item.image && (
                        <img src={item.image} alt="" className="cart-item__image" />
                      )}
                      <div className="cart-item__details">
                        <h3>{item.name}</h3>
                        <p>{item.variant}</p>
                        <p>{item.price}</p>
                        <div className="cart-item__controls">
                          <button
                            type="button"
                            aria-label={`Decrease ${item.name} quantity`}
                            onClick={() =>
                              updateQuantity(
                                item.id,
                                item.variant,
                                item.quantity - 1,
                              )
                            }
                          >
                            −
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            type="button"
                            aria-label={`Increase ${item.name} quantity`}
                            onClick={() =>
                              updateQuantity(
                                item.id,
                                item.variant,
                                item.quantity + 1,
                              )
                            }
                          >
                            +
                          </button>
                          <button
                            className="cart-item__remove"
                            type="button"
                            onClick={() => removeItem(item.id, item.variant)}
                          >
                            REMOVE
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="cart-checkout-footer">
                  <p className="cart-total">
                    <span>ORDER TOTAL</span>
                    <strong>
                      {cartTotal === null
                        ? 'Price unavailable'
                        : formatPrice(cartTotal)}
                    </strong>
                  </p>
                  <button
                    className="cart-checkout"
                    type="button"
                    onClick={() => {
                      setCartOpen(false)
                      navigate('/checkout')
                    }}
                  >
                    CHECK OUT
                  </button>
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </header>
  )
}
