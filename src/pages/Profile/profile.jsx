import { useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import defaultAvatar from '../../assets/profile-pictures/default.svg'
import './profile.css'

const MAX_AVATAR_SIZE = 2 * 1024 * 1024

export default function Profile() {
  const navigate = useNavigate()
  const fileInput = useRef(null)
  const email = localStorage.getItem('sameenergy_user_email')
  const nameKey = email ? `sameenergy_profile_name:${email}` : ''
  const pictureKey = email ? `sameenergy_profile_picture:${email}` : ''
  const [name, setName] = useState(() =>
    nameKey ? localStorage.getItem(nameKey) || '' : '',
  )
  const [avatar, setAvatar] = useState(() =>
    pictureKey ? localStorage.getItem(pictureKey) || defaultAvatar : defaultAvatar,
  )
  const [message, setMessage] = useState('')

  if (!email) {
    return <Navigate to="/login" replace />
  }

  function saveProfile(event) {
    event.preventDefault()
    const trimmedName = name.trim()

    if (!trimmedName) {
      setMessage('Enter your name.')
      return
    }

    try {
      localStorage.setItem(nameKey, trimmedName)
      setName(trimmedName)
      setMessage('Profile details saved in this browser.')
    } catch {
      setMessage('Could not save your profile details.')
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
          <small>JPG, PNG, GIF or WEBP. Maximum 2 MB.</small>
        </div>

        <form className="profile-form" onSubmit={saveProfile}>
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
          <label htmlFor="profileEmail">EMAIL ADDRESS</label>
          <input
            id="profileEmail"
            name="email"
            type="email"
            value={email}
            readOnly
          />
          <button className="gold-button" type="submit">SAVE PROFILE</button>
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
          <p className="form-note">Password changes require a connected account service.</p>
        </div>
        <form className="profile-form">
          <label htmlFor="currentPassword">CURRENT PASSWORD</label>
          <input id="currentPassword" type="password" autoComplete="current-password" disabled />
          <label htmlFor="newPassword">NEW PASSWORD</label>
          <input id="newPassword" type="password" autoComplete="new-password" minLength="8" disabled />
          <button className="gold-button" type="button" disabled>CHANGE PASSWORD</button>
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
