import { Link } from 'react-router-dom'

const brands = [
  { name: 'Nike', logo: '/img/nikelogo.jpg' },
  { name: 'Jordan', logo: '/img/air-jordan-logo.png' },
  { name: 'Rolex', logo: '/img/rolex-logo.png' },
  { name: 'Louis Vuitton', logo: '/img/loui logo.jpg' },
  { name: 'Adidas', logo: '/img/adidas logo.jpg' },
  { name: 'SameEnergy', logo: '/img/sameenergy_logo_600x600.jpg' },
]

export default function BrandMainSection() {
  return (
    <section className="brands-section">
      <div className="brands-header">
        <h2>THE BRANDS</h2>
        <p>Selected brands. Same energy.</p>
      </div>
      <div className="brands-grid">
        {brands.map(({ name, logo }) => (
          <Link
            key={name}
            className="brand-card"
            to={`/shop?brand=${encodeURIComponent(name)}`}
            aria-label={`Show ${name} products`}
          >
            <img
              className="brand-card__logo"
              src={logo}
              alt={`${name} logo`}
            />
          </Link>
        ))}
      </div>
    </section>
  )
}
