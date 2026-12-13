import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

function getResponseMessage(body) {
  if (body && typeof body === 'object') {
    return body.message || body.Message || body.error || body.title || ''
  }
  return typeof body === 'string' ? body : ''
}

async function readResponse(response) {
  const text = await response.text()
  if (!text) return ''

  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

function getUserRecord(body) {
  if (Array.isArray(body)) return body[0] ?? {}
  if (!body || typeof body !== 'object') return {}

  const nestedRecord =
    body.user ?? body.User ?? body.data ?? body.Data ?? body.result ?? body.Result
  if (Array.isArray(nestedRecord)) return nestedRecord[0] ?? {}
  return nestedRecord && typeof nestedRecord === 'object' ? nestedRecord : body
}

function getUserField(record, fieldNames) {
  const matchingEntry = Object.entries(record).find(([key, value]) => {
    return fieldNames.some(
      (fieldName) => fieldName.toLowerCase() === key.toLowerCase(),
    ) && value != null
  })
  return matchingEntry?.[1]
}

function getAuthenticatedUserData(body, fallbackEmail) {
  const user = getUserRecord(body)
  const addressValue = getUserField(user, [
    'address',
    'streetAddress',
    'shippingAddress',
  ])
  const address =
    addressValue && typeof addressValue === 'object'
      ? getUserField(addressValue, ['street', 'addressLine', 'address'])
      : addressValue
  const firstName = getUserField(user, ['firstName'])
  const lastName = getUserField(user, ['lastName'])

  return {
    id: getUserField(user, ['id', 'userId', 'user_id']),
    name:
      getUserField(user, ['name', 'fullName', 'displayName']) ||
      [firstName, lastName].filter(Boolean).join(' '),
    email: getUserField(user, ['email', 'emailAddress']) || fallbackEmail,
    phone: getUserField(user, ['phone', 'phoneNumber', 'telephone']) || '',
    address: address || '',
    city:
      getUserField(user, ['city', 'town']) ||
      (addressValue && typeof addressValue === 'object'
        ? getUserField(addressValue, ['city', 'town'])
        : '') ||
      '',
    postalCode:
      getUserField(user, ['postalCode', 'zipCode', 'zip']) ||
      (addressValue && typeof addressValue === 'object'
        ? getUserField(addressValue, ['postalCode', 'zipCode', 'zip'])
        : '') ||
      '',
    country:
      getUserField(user, ['country']) ||
      (addressValue && typeof addressValue === 'object'
        ? getUserField(addressValue, ['country'])
        : '') ||
      '',
  }
}

export default function LoginMainSection() {
  const navigate = useNavigate()
  const [showRegister, setShowRegister] = useState(false)
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleLogin(event) {
    event.preventDefault()
    setMessage('')
    setSubmitting(true)

    const formData = new FormData(event.currentTarget)
    const email = String(formData.get('email') || '').trim()
    const password = String(formData.get('password') || '')
    const query = new URLSearchParams({ password })

    try {
      const response = await fetch(
        `https://localhost:7181/User/GetAUser/${encodeURIComponent(email)}?${query}`,
      )
      const body = await readResponse(response)

      if (!response.ok) {
        throw new Error(
          getResponseMessage(body) || `Sign in failed (HTTP ${response.status}).`,
        )
      }

      const userData = getAuthenticatedUserData(body, email)
      if (userData.id != null) {
        localStorage.setItem('sameenergy_user_id', String(userData.id))
      } else {
        localStorage.removeItem('sameenergy_user_id')
      }
      localStorage.setItem('sameenergy_user_data', JSON.stringify(userData))
      if (userData.name) {
        localStorage.setItem(
          `sameenergy_profile_name:${email}`,
          userData.name,
        )
      }
      localStorage.setItem('sameenergy_user_email', email)
      window.dispatchEvent(new Event('sameenergy:auth-change'))
      navigate('/profile')
    } catch (error) {
      setMessage(
        error instanceof TypeError
          ? 'Could not connect to the server. Check that the API is running.'
          : error.message,
      )
    } finally {
      setSubmitting(false)
    }
  }

  async function handleRegister(event) {
    event.preventDefault()
    setMessage('')

    const formData = new FormData(event.currentTarget)
    const name = String(formData.get('name') || '').trim()
    const email = String(formData.get('email') || '').trim()
    const password = String(formData.get('password') || '')
    const confirmPassword = String(formData.get('confirmPassword') || '')
    const passwordRequirements = /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/

    if (!name) return setMessage('Enter your name.')
    if (!email.includes('@')) return setMessage('Enter a valid email address containing @.')
    if (!passwordRequirements.test(password)) {
      return setMessage(
        'Password must be at least 8 characters and include an uppercase letter, a number and a special character.',
      )
    }
    if (password !== confirmPassword) {
      return setMessage('The passwords do not match.')
    }

    setSubmitting(true)
    try {
      const response = await fetch('https://localhost:7181/User/AddUser', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      })
      const body = await readResponse(response)

      if (!response.ok) {
        throw new Error(
          getResponseMessage(body) || `Registration failed (HTTP ${response.status}).`,
        )
      }

      setMessage(getResponseMessage(body) || 'Registration successful. You can now sign in.')
      event.currentTarget.reset()
      setShowRegister(false)
    } catch (error) {
      setMessage(
        error instanceof TypeError
          ? 'Could not connect to the server. Check that the API is running.'
          : error.message,
      )
    } finally {
      setSubmitting(false)
    }
  }

  function switchForm(register) {
    setShowRegister(register)
    setMessage('')
  }

  return (
    <main className="login-page">
      <div className="login-box">
        <div className="login-logo">
          <h1>SAME<br /><span>ENERGY</span></h1>
          <p>AUTHENTICATED STYLE</p>
        </div>
        <hr className="line" />

        {!showRegister ? (
          <section id="loginSection">
            <h2>Welcome back</h2>
            <p className="subtitle">Sign in to your SAMEENERGY account</p>
            <form id="loginForm" onSubmit={handleLogin}>
              <label htmlFor="loginEmail">EMAIL ADDRESS</label>
              <input type="email" id="loginEmail" name="email" autoComplete="email" required />
              <label htmlFor="loginPassword">PASSWORD</label>
              <input type="password" id="loginPassword" name="password" autoComplete="current-password" required />
              <button type="submit" className="login-btn" disabled={submitting}>SIGN IN</button>
            </form>
            <button type="button" className="bottom-link form-switch" onClick={() => switchForm(true)}>
              CREATE AN ACCOUNT
            </button>
          </section>
        ) : (
          <section id="registerSection">
            <h2>Create account</h2>
            <p className="subtitle">Join the SAMEENERGY community</p>
            <form id="registerForm" onSubmit={handleRegister}>
              <label htmlFor="registerName">NAME</label>
              <input type="text" id="registerName" name="name" autoComplete="name" required />
              <label htmlFor="registerEmail">EMAIL ADDRESS</label>
              <input type="email" id="registerEmail" name="email" autoComplete="email" required />
              <label htmlFor="registerPassword">PASSWORD</label>
              <input type="password" id="registerPassword" name="password" autoComplete="new-password" minLength="8" aria-describedby="passwordRequirements" required />
              <small id="passwordRequirements" className="form-hint">
                Minimum 8 characters, with an uppercase letter, a number and a special character.
              </small>
              <label htmlFor="confirmPassword">CONFIRM PASSWORD</label>
              <input type="password" id="confirmPassword" name="confirmPassword" autoComplete="new-password" required />
              <button type="submit" className="login-btn" disabled={submitting}>CREATE ACCOUNT</button>
            </form>
            <button type="button" className="bottom-link form-switch" onClick={() => switchForm(false)}>
              BACK TO SIGN IN
            </button>
          </section>
        )}

        <p id="message" role="status" aria-live="polite">{message}</p>
        <Link to="/" className="bottom-link">BACK TO WEBSITE</Link>
      </div>
    </main>
  )
}
