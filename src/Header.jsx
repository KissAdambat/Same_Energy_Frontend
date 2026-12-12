import { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import defaultAvatar from './assets/profile-pictures/default.svg'

export default function Header() {
  const [authenticatedEmail, setAuthenticatedEmail] = useState(() =>
    localStorage.getItem('sameenergy_user_email') || '',
  )
  const [profileRevision, setProfileRevision] = useState(0)

  useEffect(() => {
    const updateAuthentication = () => {
      setAuthenticatedEmail(localStorage.getItem('sameenergy_user_email') || '')
      setProfileRevision((revision) => revision + 1)
    }

    window.addEventListener('sameenergy:auth-change', updateAuthentication)
    return () =>
      window.removeEventListener('sameenergy:auth-change', updateAuthentication)
  }, [])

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
      <div className="cart">CART (<span id="cart-count">0</span>)</div>
    </header>
  )
}