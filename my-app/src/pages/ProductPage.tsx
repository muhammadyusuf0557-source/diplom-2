import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import axios from 'axios'
import { Swiper, SwiperSlide } from 'swiper/react'
import 'swiper/css'

interface ProductDetail {
  id: number
  title: string
  description: string
  thumbnail: string
  images: string[]
  price: number
  discountPercentage: number
  stock: number
  rating?: number
  brand?: string
  category?: string
}

export default function ProductPage() {
  const { id } = useParams()
  const [product, setProduct] = useState<ProductDetail | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    setProduct(null)
    setError(null)
    axios
      .get(`https://dummyjson.com/products/${id}`)
      .then((r) => setProduct(r.data))
      .catch((e) => setError(e.message || 'Failed to load product'))
  }, [id])

  if (error) return <div className="status status-error">{error}</div>
  if (!product) return <div className="status">Loading product...</div>

  const discounted = product.price - (product.price * (product.discountPercentage || 0)) / 100
  const images = product.images?.length ? product.images : [product.thumbnail]

  const stars = product.rating
    ? '★'.repeat(Math.floor(product.rating)) + (product.rating % 1 >= 0.5 ? '½' : '')
    : 'No rating'

  return (
    <div className="container">
      <Link to="/" className="back-link">← Back to products</Link>
      <h1>{product.title}</h1>
      <div className="product-detail">
        <div className="product-gallery">
          <Swiper spaceBetween={10} slidesPerView={1}>
            {images.map((src, idx) => (
              <SwiperSlide key={idx}>
                <img src={src} alt={`${product.title}-${idx}`} className="detail-image" />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
        <div className="product-info">
          <p>{product.description}</p>
          <div className="product-meta">
            <div>
              Price: <strong>${product.price.toFixed(2)}</strong>
            </div>
            <div>
              Discount: <strong>{product.discountPercentage.toFixed(0)}%</strong>
            </div>
            <div>
              Final: <strong>${discounted.toFixed(2)}</strong>
            </div>
            <div>
              Stock: <strong>{product.stock}</strong>
            </div>
            <div>
              Rating: <strong>{stars}</strong> <span>({product.rating?.toFixed(1)})</span>
            </div>
            {product.brand && <div>Brand: <strong>{product.brand}</strong></div>}
            {product.category && <div>Category: <strong>{product.category}</strong></div>}
          </div>
        </div>
      </div>
    </div>
  )
}
