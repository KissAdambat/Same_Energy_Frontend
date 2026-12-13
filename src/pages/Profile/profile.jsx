import { useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import defaultAvatar from '../../assets/profile-pictures/default.svg'
import './profile.css'

const MAX_AVATAR_SIZE = 2 * 1024 * 1024
const PASSWORD_REQUIREMENTS = /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).{8,}$/
const PASSWORD_REQUIREMENTS_MESSAGE =
  'Password must be at least 8 characters and include an uppercase letter, a number and a special character.'

function getSavedUserData() {
  try {
    const userData = JSON.parse(localStorage.getItem('sameenergy_user_data') || '{}')
    return userData && typeof userData === 'object' && !Array.isArray(userData)
      ? userData
      : {}
  } catch (error) {
    console.error('Could not read saved account details:', error)
    return {}
  }
}

function getResponseMessage(body) {
  if (body && typeof body === 'object') {
    return body.message || body.Message || body.error || body.title || ''
  }
  return typeof body === 'string' ? body : ''
}

async function readResponseBody(response) {
  const text = await response.text()
  if (!text) return ''

  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

export default function Profile() {
  const navigate = useNavigate()
  const fileInput = useRef(null)
  const email = localStorage.getItem('sameenergy_user_email')
  const userId = localStorage.getItem('sameenergy_user_id')
  const userData = getSavedUserData()
  const nameKey = email ? `sameenergy_profile_name:${email}` : ''
  const pictureKey = email ? `sameenergy_profile_picture:${email}` : ''
  const [name, setName] = useState(() =>
    (nameKey ? localStorage.getItem(nameKey) : '') || userData.name || '',
  )
  const [phone, setPhone] = useState(() => userData.phone || '')
  const [address, setAddress] = useState(() => userData.address || '')
  const [saving, setSaving] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)
  const [avatar, setAvatar] = useState(() =>
    pictureKey ? localStorage.getItem(pictureKey) || defaultAvatar : defaultAvatar,
  )
  const [message, setMessage] = useState('')

  if (!email) {
    return <Navigate to="/login" replace />
  }

  async function saveProfile(event) {
    event.preventDefault()
    const trimmedName = name.trim()
    const trimmedPhone = phone.trim()
    const addressParts = address.split(',').map((part) => part.trim())
    const trimmedAddress = addressParts.join(', ')

    if (!trimmedName) {
      setMessage('Enter your name.')
      return
    }

    if (!trimmedPhone) {
      setMessage('Enter your phone number.')
      return
    }

    if (addressParts.length !== 6 || addressParts.some((part) => !part)) {
      setMessage('Enter the address as country, county, postal code, city, street, house number.')
      return
    }

    if (!userId) {
      setMessage('Could not update your profile because your account ID is missing. Please sign in again.')
      return
    }

    setSaving(true)
    setMessage('')
    try {
      const query = new URLSearchParams({
        name: trimmedName,
        phone: trimmedPhone,
        address: trimmedAddress,
      })
      const response = await fetch(
        `https://localhost:7181/User/UpdateUser/${encodeURIComponent(userId)}?${query}`,
        { method: 'PUT' },
      )
      const responseBody = await readResponseBody(response)

      if (!response.ok) {
        throw new Error(
          getResponseMessage(responseBody) || `Profile update failed (HTTP ${response.status}).`,
        )
      }

      const updatedUserData = {
        ...userData,
        id: userId,
        name: trimmedName,
        phone: trimmedPhone,
        address: trimmedAddress,
      }
      localStorage.setItem(nameKey, trimmedName)
      localStorage.setItem('sameenergy_user_data', JSON.stringify(updatedUserData))
      setName(trimmedName)
      setPhone(trimmedPhone)
      setAddress(trimmedAddress)
      setMessage(getResponseMessage(responseBody) || 'Profile details updated.')
    } catch (error) {
      setMessage(
        error instanceof TypeError
          ? 'Could not connect to the server. Check that the API is running.'
          : error.message,
      )
    } finally {
      setSaving(false)
    }
  }

  async function savePassword(event) {
    event.preventDefault()
    setMessage('')

    const form = event.currentTarget
    const formData = new FormData(form)
    const newPassword = String(formData.get('newPassword') || '')
    const confirmPassword = String(formData.get('confirmPassword') || '')

    if (!PASSWORD_REQUIREMENTS.test(newPassword)) {
      setMessage(PASSWORD_REQUIREMENTS_MESSAGE)
      return
    }

    if (newPassword !== confirmPassword) {
      setMessage('The passwords do not match.')
      return
    }

    if (!userId) {
      setMessage('Could not update your password because your account ID is missing. Please sign in again.')
      return
    }

    setSavingPassword(true)
    try {
      const response = await fetch(
        `https://localhost:7181/User/UpdateUserPassword/${encodeURIComponent(userId)}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newPassword),
        },
      )
      const responseBody = await readResponseBody(response)

      if (!response.ok) {
        throw new Error(
          getResponseMessage(responseBody) || `Password update failed (HTTP ${response.status}).`,
        )
      }

      form.reset()
      setMessage(getResponseMessage(responseBody) || 'Password updated.')
    } catch (error) {
      setMessage(
        error instanceof TypeError
          ? 'Could not connect to the server. Check that the API is running.'
          : error.message,
      )
    } finally {
      setSavingPassword(false)
    }
  }

  function uploadAvatar(event) {
    const [image] = event.target.files || []
    if (!image) return

    if (!image.type.startsWith('image/')) {
      setMessage('Please select an image file.')
      event.target.value = ''
      return
    }

    if (image.size > MAX_AVATAR_SIZE) {
      setMessage('The image must be smaller than 2 MB.')
      event.target.value = ''
      return
    }

    const reader = new FileReader()
    reader.addEventListener('load', () => {
      if (typeof reader.result !== 'string') {
        setMessage('Could not read the selected image.')
        return
      }

      try {
        localStorage.setItem(pictureKey, reader.result)
        setAvatar(reader.result)
        window.dispatchEvent(new Event('sameenergy:auth-change'))
        setMessage('Profile picture saved in this browser.')
      } catch {
        setMessage('Could not save this image in browser storage. Try a smaller image.')
      }
    })
    reader.addEventListener('error', () => {
      setMessage('Could not read the selected image.')
    })
    reader.readAsDataURL(image)
    event.target.value = ''
  }

  function logout() {
    localStorage.removeItem('sameenergy_user_email')
    localStorage.removeItem('sameenergy_user_id')
    localStorage.removeItem('sameenergy_user_data')
    window.dispatchEvent(new Event('sameenergy:auth-change'))
    navigate('/login', { replace: true })
  }

  return (
    <main className="profile-page">
      <section className="page-heading">
        <p className="eyebrow">SAMEENERGY ACCOUNT</p>
        <h1>MY PROFILE</h1>
        <p>Manage your profile, picture and account settings.</p>
      </section>

      <p className="profile-message" role="status" aria-live="polite">
        {message}
      </p>

      <section className="profile-card profile-overview">
        <div className="avatar-column">
          <img
            className="profile-picture"
            src={avatar}
            alt="Profile picture"
            onError={() => setAvatar(defaultAvatar)}
          />
          <button
            className="upload-button"
            type="button"
            onClick={() => fileInput.current?.click()}
          >
            UPLOAD PHOTO
          </button>
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            hidden
            onChange={uploadAvatar}
          />
          <small>Optional. JPG, PNG, GIF or WEBP, maximum 2 MB. The default avatar is used if no photo is uploaded.</small>
        </div>

        <form className="profile-form" onSubmit={saveProfile} noValidate>
          <h2>PROFILE DETAILS</h2>
          <label htmlFor="profileName">NAME</label>
          <input
            id="profileName"
            name="name"
            type="text"
            autoComplete="name"
            maxLength="100"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <label htmlFor="profilePhone">PHONE NUMBER</label>
          <input
            id="profilePhone"
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
          <label htmlFor="profileAddress">BILLING ADDRESS</label>
          <p className="form-note" id="profileAddressWarning">
            Enter exactly six comma-separated parts: country, county, postal code, city, street, house number.
          </p>
          <input
            id="profileAddress"
            name="address"
            type="text"
            autoComplete="street-address"
            placeholder="Country, County, Postal code, City, Street, House number"
            aria-describedby="profileAddressWarning"
            required
            value={address}
            onChange={(event) => setAddress(event.target.value)}
          />
          <label htmlFor="profileEmail">EMAIL ADDRESS</label>
          <input
            id="profileEmail"
            name="email"
            type="email"
            value={email}
            readOnly
          />
          <button className="gold-button" type="submit" disabled={saving}>
            {saving ? 'SAVING...' : 'SAVE PROFILE'}
          </button>
        </form>
      </section>

      <section className="profile-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">YOUR ORDER HISTORY</p>
            <h2>MY PURCHASES</h2>
          </div>
        </div>
        <div className="purchase-list">
          <p className="empty-state">No purchase history is available yet.</p>
        </div>
      </section>

      <section className="profile-card account-settings">
        <div>
          <p className="eyebrow">ACCOUNT SECURITY</p>
          <h2>CHANGE PASSWORD</h2>
          <p className="form-note" id="passwordRequirements">
            Minimum 8 characters, including an uppercase letter, a number and a special character.
          </p>
        </div>
        <form className="profile-form" onSubmit={savePassword} noValidate>
          <label htmlFor="newPassword">NEW PASSWORD</label>
          <input
            id="newPassword"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            minLength="8"
            aria-describedby="passwordRequirements"
            required
            disabled={savingPassword}
          />
          <label htmlFor="confirmPassword">CONFIRM NEW PASSWORD</label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            aria-describedby="passwordRequirements"
            required
            disabled={savingPassword}
          />
          <button className="gold-button" type="submit" disabled={savingPassword}>
            {savingPassword ? 'SAVING...' : 'CHANGE PASSWORD'}
          </button>
        </form>
      </section>

      <section className="profile-card danger-zone">
        <div>
          <p className="eyebrow">ACCOUNT MANAGEMENT</p>
          <h2>ACCOUNT</h2>
          <p className="form-note">Signed in as {email}</p>
        </div>
        <button className="danger-button" type="button" onClick={logout}>
          SIGN OUT
        </button>
      </section>
    </main>
  )
}
