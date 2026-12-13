import { useState } from 'react'
import { Link } from 'react-router-dom'
import { formatPrice, getCartTotal, useCart } from '../../useCart'
import './checkout.css'

const PAYMENT_METHODS = [
  { id: 'card', title: 'Credit or debit card', detail: 'Visa, Mastercard and more' },
  { id: 'crypto', title: 'Cryptocurrency', detail: 'Crypto payment option' },
  { id: 'apple-pay', title: 'Apple Pay', detail: 'Pay with Apple Pay' },
  { id: 'google-pay', title: 'Google Pay', detail: 'Pay with Google Pay' },
]

function getSavedCustomerDetails() {
  const email = localStorage.getItem('sameenergy_user_email') || ''
  const userId = localStorage.getItem('sameenergy_user_id')
  let userData = {}

  try {
    const savedData = JSON.parse(
      localStorage.getItem('sameenergy_user_data') || '{}',
    )
    if (savedData && typeof savedData === 'object' && !Array.isArray(savedData)) {
      userData = savedData
    }
  } catch (error) {
    console.error('Could not read saved account details for checkout:', error)
  }

  if (
    userId &&
    userData.id != null &&
    String(userData.id) !== userId
  ) {
    userData = {}
  }

  const profileName = email
    ? localStorage.getItem(`sameenergy_profile_name:${email}`) || ''
    : ''
  const addressParts =
    typeof userData.address === 'string'
      ? userData.address.split(',').map((part) => part.trim())
      : []
  const hasBillingAddress =
    addressParts.length === 6 && addressParts.every(Boolean)

  return {
    name: profileName || userData.name || '',
    email: email || userData.email || '',
    phone: userData.phone || '',
    address: hasBillingAddress
      ? `${addressParts[4]}, ${addressParts[5]}`
      : userData.address || '',
    city: hasBillingAddress ? addressParts[3] : userData.city || '',
    postalCode: hasBillingAddress ? addressParts[2] : userData.postalCode || '',
    country: hasBillingAddress ? addressParts[0] : userData.country || '',
  }
}

export default function Checkout() {
  const { items } = useCart()
  const cartTotal = getCartTotal(items)
  const [step, setStep] = useState('address')
  const [deliveryDetails, setDeliveryDetails] = useState(null)
  const [paymentMethod, setPaymentMethod] = useState('')
  const [customerDetails] = useState(getSavedCustomerDetails)

  function submitDeliveryDetails(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    setDeliveryDetails(Object.fromEntries(formData.entries()))
    setStep('payment')
  }

  if (items.length === 0) {
    return (
      <main className="checkout-page">
        <section className="checkout-panel checkout-empty">
          <p className="checkout-eyebrow">SAMEENERGY CHECKOUT</p>
          <h1>Your cart is empty</h1>
          <Link className="checkout-button" to="/shop">
            CONTINUE SHOPPING
          </Link>
        </section>
      </main>
    )
  }

  return (
    <main className="checkout-page">
      <section className="checkout-panel">
        <p className="checkout-eyebrow">SAMEENERGY CHECKOUT</p>
        <h1>CHECKOUT</h1>
        <ol className="checkout-progress" aria-label="Checkout progress">
          <li className={step === 'address' ? 'active' : 'complete'}>
            1. DELIVERY
          </li>
          <li className={step === 'payment' ? 'active' : ''}>
            2. PAYMENT
          </li>
          <li className={step === 'confirmation' ? 'active' : ''}>
            3. REVIEW
          </li>
        </ol>
        <p className="checkout-total">
          <span>ORDER TOTAL</span>
          <strong>
            {cartTotal === null
              ? 'Price unavailable'
              : formatPrice(cartTotal)}
          </strong>
        </p>

        {step === 'address' && (
          <form className="checkout-form" onSubmit={submitDeliveryDetails}>
            <h2>Delivery details</h2>
            <label htmlFor="delivery-name">FULL NAME</label>
            <input
              id="delivery-name"
              name="name"
              autoComplete="name"
              defaultValue={customerDetails.name}
              required
            />
            <div className="checkout-form__row">
              <div>
                <label htmlFor="delivery-email">EMAIL ADDRESS</label>
                <input
                  id="delivery-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  defaultValue={customerDetails.email}
                  required
                />
              </div>
              <div>
                <label htmlFor="delivery-phone">PHONE NUMBER</label>
                <input
                  id="delivery-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  defaultValue={customerDetails.phone}
                  required
                />
              </div>
            </div>
            <label htmlFor="delivery-address">STREET ADDRESS</label>
            <input
              id="delivery-address"
              name="address"
              autoComplete="street-address"
              defaultValue={customerDetails.address}
              required
            />
            <div className="checkout-form__row">
              <div>
                <label htmlFor="delivery-city">CITY</label>
                <input
                  id="delivery-city"
                  name="city"
                  autoComplete="address-level2"
                  defaultValue={customerDetails.city}
                  required
                />
              </div>
              <div>
                <label htmlFor="delivery-postal-code">POSTAL CODE</label>
                <input
                  id="delivery-postal-code"
                  name="postalCode"
                  autoComplete="postal-code"
                  defaultValue={customerDetails.postalCode}
                  required
                />
              </div>
            </div>
            <label htmlFor="delivery-country">COUNTRY</label>
            <input
              id="delivery-country"
              name="country"
              autoComplete="country-name"
              defaultValue={customerDetails.country}
              required
            />
            <button className="checkout-button" type="submit">
              CONTINUE TO PAYMENT
            </button>
          </form>
        )}

        {step === 'payment' && (
          <section className="checkout-payment">
            <h2>Choose a payment method</h2>
            <p className="checkout-address">
              Delivering to {deliveryDetails.name}, {deliveryDetails.address},{' '}
              {deliveryDetails.city} {deliveryDetails.postalCode},{' '}
              {deliveryDetails.country}
            </p>
            <fieldset>
              <legend>PAYMENT METHOD</legend>
              {PAYMENT_METHODS.map((method) => (
                <label className="payment-option" key={method.id}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method.id}
                    checked={paymentMethod === method.id}
                    onChange={(event) => setPaymentMethod(event.target.value)}
                  />
                  <span>
                    <strong>{method.title}</strong>
                    <small>{method.detail}</small>
                  </span>
                </label>
              ))}
            </fieldset>
            <p className="checkout-demo-note" role="status">
              Payment methods are shown for preview only. No payment provider is
              connected, so no payment will be taken.
            </p>
            <div className="checkout-actions">
              <button
                className="checkout-button checkout-button--secondary"
                type="button"
                onClick={() => setStep('address')}
              >
                BACK TO DELIVERY
              </button>
              <button
                className="checkout-button"
                type="button"
                disabled={!paymentMethod}
                onClick={() => setStep('confirmation')}
              >
                REVIEW ORDER
              </button>
            </div>
          </section>
        )}

        {step === 'confirmation' && (
          <section className="checkout-review">
            <h2>Review your order</h2>
            <div className="checkout-review__section">
              <h3>Delivery address</h3>
              <p>
                {deliveryDetails.name}
                <br />
                {deliveryDetails.address}
                <br />
                {deliveryDetails.city}, {deliveryDetails.postalCode}
                <br />
                {deliveryDetails.country}
                <br />
                {deliveryDetails.email} · {deliveryDetails.phone}
              </p>
            </div>
            <div className="checkout-review__section">
              <h3>Payment method</h3>
              <p>
                {PAYMENT_METHODS.find((method) => method.id === paymentMethod)?.title}
              </p>
            </div>
            <div className="checkout-review__section">
              <h3>Items</h3>
              <ul>
                {items.map((item) => (
                  <li key={`${item.id}-${item.variant}`}>
                    {item.name} · {item.variant} · Qty {item.quantity} · {item.price}
                  </li>
                ))}
              </ul>
            </div>
            <p className="checkout-demo-note" role="status">
              This is a checkout preview. Your order has not been submitted and
              no payment has been processed.
            </p>
            <div className="checkout-actions">
              <button
                className="checkout-button checkout-button--secondary"
                type="button"
                onClick={() => setStep('payment')}
              >
                BACK TO PAYMENT
              </button>
              <Link className="checkout-button" to="/shop">
                RETURN TO SHOP
              </Link>
            </div>
          </section>
        )}
      </section>
    </main>
  )
}
