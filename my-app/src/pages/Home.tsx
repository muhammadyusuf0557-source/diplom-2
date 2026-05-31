import { useEffect, useMemo, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../utils/hooks'
import { fetchCategories, fetchProducts } from '../store/productsSlice'
import ProductCard from '../components/ProductCard'
import * as ReactPaginateModule from 'react-paginate'

const unwrapComponent = (module: any): any => {
  if (module && typeof module === 'object' && 'default' in module) {
    return unwrapComponent(module.default)
  }
  return module
}

const Paginator = unwrapComponent(ReactPaginateModule)
const PER_PAGE = 12

export default function Home() {
  const dispatch = useAppDispatch()
  const { items, total, loading, error, categories, categoriesLoading } = useAppSelector((s) => s.products)
  const [page, setPage] = useState(0)
  const [sortBy, setSortBy] = useState('')
  const [search, setSearch] = useState('')
  const [startsWith, setStartsWith] = useState('')
  const [category, setCategory] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [minRating, setMinRating] = useState('0')

  useEffect(() => {
    dispatch(fetchCategories())
  }, [dispatch])

  useEffect(() => {
    const skip = page * PER_PAGE
    dispatch(
      fetchProducts({
        limit: PER_PAGE,
        skip,
        sortBy: sortBy || undefined,
      }),
    )
  }, [dispatch, page, sortBy])

  const handlePageClick = (selected: { selected: number }) => {
    setPage(selected.selected)
  }

  const filteredItems = useMemo(() => {
    const textQuery = search.trim().toLowerCase()
    const letter = startsWith.trim().toLowerCase()
    const min = Number(minPrice)
    const max = Number(maxPrice)
    const rating = Number(minRating)

    return items.filter((product) => {
      if (category && product.category !== category) return false
      if (textQuery && !product.title.toLowerCase().includes(textQuery) && !product.description.toLowerCase().includes(textQuery)) return false
      if (letter && !product.title.toLowerCase().startsWith(letter)) return false
      if (!Number.isNaN(min) && min > 0 && product.price < min) return false
      if (!Number.isNaN(max) && max > 0 && product.price > max) return false
      if (!Number.isNaN(rating) && rating > 0 && (product.rating ?? 0) < rating) return false
      return true
    })
  }, [items, search, startsWith, category, minPrice, maxPrice, minRating])

  return (
    <div className="container">
      <h1>Ultra Market</h1>
      <div className="filter-row">
        <label>
          Search:
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by title or description"
          />
        </label>
        <label>
          Starts with:
          <input
            value={startsWith}
            onChange={(e) => setStartsWith(e.target.value)}
            placeholder="Letter"
            maxLength={1}
          />
        </label>
        <label>
          Category:
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All</option>
            {categories.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Price min:
          <input
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="0"
          />
        </label>
        <label>
          Price max:
          <input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="0"
          />
        </label>
        <label>
          Quality:
          <select value={minRating} onChange={(e) => setMinRating(e.target.value)}>
            <option value="0">All ratings</option>
            <option value="3">3+ stars</option>
            <option value="4">4+ stars</option>
            <option value="4.5">4.5+ stars</option>
          </select>
        </label>
        <label>
          Sort:
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="">Default</option>
            <option value="title">Title</option>
            <option value="price">Price</option>
            <option value="stock">Stock</option>
          </select>
        </label>
      </div>

      {loading && <div className="status">Loading products...</div>}
      {categoriesLoading && <div className="status">Loading categories...</div>}
      {error && <div className="status status-error">{error}</div>}
      {!loading && !error && filteredItems.length === 0 && (
        <div className="status">No products match your filter.</div>
      )}

      <div className="grid">
        {filteredItems.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>

      <div className="pagination-wrapper">
        <Paginator
          pageCount={Math.ceil(total / PER_PAGE)}
          pageRangeDisplayed={2}
          marginPagesDisplayed={1}
          onPageChange={handlePageClick}
          forcePage={page}
          containerClassName="pagination"
          activeClassName="active"
        />
      </div>
    </div>
  )
}
