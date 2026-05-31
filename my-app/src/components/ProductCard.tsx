import { Link } from 'react-router-dom'
// Use a static thumbnail in cards to avoid Swiper-driven layout shifts
import type { Product } from '../store/productsSlice'

interface Props {
  product: Product
}

const getStars = (rating?: number) => {
  if (!rating) return 'No rating'
  const fullStars = Math.floor(rating)
  const halfStar = rating % 1 >= 0.5
  const stars = '★'.repeat(fullStars) + (halfStar ? '½' : '')
  return `${stars} (${rating.toFixed(1)})`
}

export default function ProductCard({ product }: Props) {
  const discounted = product.price - (product.price * (product.discountPercentage || 0)) / 100
  const images = product.images && product.images.length > 0 ? product.images.slice(0, 3) : [product.thumbnail]

  return (
    <article className="card">
      <Link to={`/product/${product.id}`} className="card-link">
        <div className="card-thumb">
          <img src={images[0]} alt={`${product.title}-thumb`} className="card-image" />
        </div>
        <h3>{product.title}</h3>
      </Link>
      <p className="desc">{product.description}</p>
      <div className="meta card-meta">
        <span>Price: <strong>${product.price.toFixed(2)}</strong></span>
        <span>Discount: <strong>{product.discountPercentage?.toFixed(0) ?? 0}%</strong></span>
      </div>
      <div className="meta card-meta">
        <span>Final: <strong>${discounted.toFixed(2)}</strong></span>
        <span>Stock: <strong>{product.stock}</strong></span>
      </div>
      <div className="rating-row">
        <span className="rating-stars">{getStars(product.rating)}</span>
        {product.brand && <span>Brand: <strong>{product.brand}</strong></span>}
      </div>
    </article>
  )
}
