// src/pages/Product/ProdMainSection.jsx
import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useCart } from '../../useCart'

const ALL_PRODUCTS_URL = 'https://localhost:7181/products/GetAllProducts'
const SEARCH_PRODUCTS_URL = 'https://localhost:7181/products/GetProductsByName/'

function normalize(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('hu')
    .trim()
}

function getProductBrand(product) {
  const brand = product.brand ?? product.brandName ?? product.brand_name
  return typeof brand === 'object' && brand !== null ? brand.name ?? '' : brand ?? ''
}

function getProductCategory(product) {
  const category =
    product.category ??
    product.Category ??
    product.categoryName ??
    product.category_name ??
    ''

  if (typeof category === 'object' && category !== null) {
    return (
      category.name ??
      category.Name ??
      category.categoryName ??
      category.CategoryName ??
      category.category_name ??
      category.title ??
      category.Title ??
      ''
    )
  }
  return category
}

function getProductOptions(product) {
  const category = normalize(getProductCategory(product))

  if (/parfum|perfume|fragrance|cologne/.test(category)) {
    return {
      label: 'Volume',
      options: ['30 ml', '50 ml', '75 ml', '100 ml'],
    }
  }
  if (/shoe|cip/.test(category)) {
    return {
      label: 'EU shoe size',
      options: Array.from({ length: 13 }, (_, index) => `EU ${35 + index}`),
    }
  }
  if (/sock|zokni/.test(category)) {
    return {
      label: 'Sock size',
      options: ['35-38', '39-42', '43-46'],
    }
  }
  if (/jean|farmer/.test(category)) {
    return {
      label: 'Waist size',
      options: ['W26', 'W28', 'W30', 'W32', 'W34', 'W36', 'W38', 'W40'],
    }
  }
  if (
    /sweat|tracksuit|melegito|polo|t-shirt|tshirt|shirt|sweater|pulover|jacket|coat|kabat/.test(
      category,
    )
  ) {
    return {
      label: 'Clothing size',
      options: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    }
  }
  if (/accessor|jewel|necklace|kieg|ekszer|nyaklanc/.test(category)) {
    return { label: 'Option', options: ['One size'] }
  }
  return { label: 'Size', options: ['One size'] }
}

export default function ProdMainSection() {
  const { addItem } = useCart()
  const [searchParams] = useSearchParams()
  const requestedBrand = searchParams.get('brand')

  const [searchText, setSearchText] = useState('')
  const [query, setQuery] = useState('')
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [variant, setVariant] = useState('One size')
  const [quantity, setQuantity] = useState(1)
  const [cartNotice, setCartNotice] = useState('')

  useEffect(() => {
    if (!selectedProduct) return undefined

    function closeOnEscape(event) {
      if (event.key === 'Escape') setSelectedProduct(null)
    }

    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [selectedProduct])

  useEffect(() => {
    const timeout = setTimeout(() => setQuery(searchText.trim()), 300)
    return () => clearTimeout(timeout)
  }, [searchText])

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    const url = query
      ? `${SEARCH_PRODUCTS_URL}${encodeURIComponent(query)}`
      : ALL_PRODUCTS_URL

    fetch(url, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Product request failed: ${response.status}`)
        }
        return response.json()
      })
      .then((data) => {
        if (!Array.isArray(data)) {
          throw new Error('The product response is not a list.')
        }
        setProducts(data)
        setLoading(false)
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        console.error('Could not load products:', err)
        setError('Products could not be loaded. Please try again later.')
        setLoading(false)
      })

    // ha új keresés indul, a régit megszakítja (a régi activeRequest.abort())
    return () => controller.abort()
  }, [query])

  const normalizedQuery = normalize(query)

  const filteredProducts = products.filter((product) => {
    const brand = getProductBrand(product)
    const matchesBrand =
      !requestedBrand || normalize(brand) === normalize(requestedBrand)
    const searchableText = [
      product.name,
      brand,
      product.description,
      product.price,
    ].join(' ')

    return matchesBrand && normalize(searchableText).includes(normalizedQuery)
  })
  const selectedProductOptions = selectedProduct
    ? getProductOptions(selectedProduct)
    : null

  function openProductOptions(product) {
    const options = getProductOptions(product)
    setSelectedProduct(product)
    setVariant(options.options[0])
    setQuantity(1)
    setCartNotice('')
  }

  function addSelectedProduct(event) {
    event.preventDefault()
    if (!selectedProduct) return

    const productId =
      selectedProduct.id ??
      selectedProduct.productId ??
      `${selectedProduct.name}-${selectedProduct.price}`

    addItem({
      id: String(productId),
      name: selectedProduct.name || 'Product',
      image: selectedProduct.image || '',
      price: selectedProduct.price ?? '',
      quantity,
      variant,
    })
    setCartNotice(`${selectedProduct.name || 'Product'} added to your cart.`)
    setSelectedProduct(null)
  }

  return (
    <main className="products-page">
      {requestedBrand && <p id="active-brand">Brand: {requestedBrand}</p>}

      <label className="shop-search-label" htmlFor="product-search">
        PRODUCT SEARCH
      </label>
      <input
        id="product-search"
        className="shop-search"
        type="search"
        placeholder="Search products..."
        autoComplete="off"
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
      />

      {loading ? (
        <p className="products-message">Loading products...</p>
      ) : error ? (
        <p className="products-message">{error}</p>
      ) : filteredProducts.length === 0 ? (
        <p className="products-message">No matching products found.</p>
      ) : (
        <div className="products-grid">
          {filteredProducts.map((product) => (
            <article className="product-card" key={product.id}>
              <img
                src={product.image}
                className="product-card__image"
                alt={product.name || 'Product'}
              />
              <div className="product-card__body">
                <h2 className="product-card__title">{product.name}</h2>
                {product.stock != null && (
                  <p className="product-card__stock">In stock: {product.stock}</p>
                )}
                <p className="product-card__description">{product.description}</p>
                <p className="product-card__price">{product.price}€</p>
                <button
                  type="button"
                  className="product-card__link"
                  onClick={() => openProductOptions(product)}
                >
                  ADD TO CART
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
      {cartNotice && (
        <p className="cart-notice" role="status" aria-live="polite">
          {cartNotice}
        </p>
      )}
      {selectedProduct && (
        <div
          className="product-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedProduct(null)
          }}
        >
          <section
            className="product-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-modal-title"
          >
            <button
              className="product-modal__close"
              type="button"
              aria-label="Close product options"
              onClick={() => setSelectedProduct(null)}
            >
              ×
            </button>
            <p className="product-modal__eyebrow">SELECT YOUR OPTIONS</p>
            <h2 id="product-modal-title">{selectedProduct.name}</h2>
            <p className="product-modal__price">{selectedProduct.price}</p>
            <form onSubmit={addSelectedProduct}>
              <label htmlFor="product-variant">
                {selectedProductOptions.label}
              </label>
              <select
                id="product-variant"
                value={variant}
                onChange={(event) => setVariant(event.target.value)}
              >
                {selectedProductOptions.options.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <label htmlFor="product-quantity">QUANTITY</label>
              <input
                id="product-quantity"
                type="number"
                min="1"
                step="1"
                value={quantity}
                onChange={(event) => {
                  const nextQuantity = Number(event.target.value)
                  if (Number.isInteger(nextQuantity) && nextQuantity >= 1) {
                    setQuantity(nextQuantity)
                  }
                }}
              />
              <button className="product-modal__submit" type="submit">
                ADD TO CART
              </button>
            </form>
          </section>
        </div>
      )}
    </main>
  )
}