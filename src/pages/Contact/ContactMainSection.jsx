import { useState } from 'react'

const MESSAGE_COOKIE = 'sameenergy_contact_message'

function getSavedMessage() {
  const cookie = document.cookie
    .split('; ')
    .find((item) => item.startsWith(`${MESSAGE_COOKIE}=`))

  if (!cookie) return ''

  try {
    return decodeURIComponent(cookie.split('=').slice(1).join('='))
  } catch {
    return ''
  }
}

export default function ContactMainSection() {
  const [message, setMessage] = useState(getSavedMessage)
  const [sent, setSent] = useState(false)

  function handleSubmit(event) {
    event.preventDefault()

    const trimmedMessage = message.trim()
    if (!trimmedMessage) return

    document.cookie = `${MESSAGE_COOKIE}=${encodeURIComponent(trimmedMessage)}; Max-Age=${60 * 60 * 24 * 30}; Path=/; SameSite=Lax`
    event.currentTarget.reset()
    setMessage('')
    setSent(true)
  }

  return (
    <section className="contact-section">
      <div className="contact-header">
        <span className="contact-tag">CONTACT</span>
        <h2>GET IN TOUCH</h2>
        <p>Have a question? Contact the SameEnergy team.</p>
      </div>

      <form className="contact-form" onSubmit={handleSubmit}>
        <input
          type="text"
          name="name"
          placeholder="NAME"
          required
        />
        <input
          type="email"
          name="email"
          placeholder="EMAIL"
          required
        />
        <textarea
          name="message"
          placeholder="MESSAGE"
          rows="5"
          maxLength="1000"
          required
          value={message}
          onChange={(event) => {
            setMessage(event.target.value)
            setSent(false)
          }}
        />
        <button type="submit" className="submit-btn">
          SEND MESSAGE
        </button>
        {sent && (
          <p className="contact-status" role="status">
            Your message has been sent.
          </p>
        )}
      </form>
    </section>
  )
}
