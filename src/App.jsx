import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Header from './Header'
import MainSection from './MainSection'
import Products from './pages/Product/products.jsx'
import Brands from './pages/Brands/brands.jsx'
import About from './pages/About/about.jsx'
import Contact from './pages/Contact/contact.jsx'

function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Header />

        <div className="page-content">
          <Routes>
            <Route path="/" element={<MainSection />} />
            <Route path="/shop" element={<Products />} />
            <Route path="/brands" element={<Brands />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
          </Routes>
        </div>

        <footer>
          <h2>SAMEENERGY</h2>
          <p>YOUR DREAMS. OUR ENERGY.</p>
          <small>EST. 2024</small>
        </footer>
      </div>
    </BrowserRouter>
  )
}

export default App
