import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import axios from 'axios'

export interface Product {
  id: number
  title: string
  description: string
  thumbnail: string
  images?: string[]
  price: number
  discountPercentage?: number
  stock: number
  rating?: number
  brand?: string
  category?: string
}

export interface CategoryItem {
  slug: string
  name: string
}

interface ProductsState {
  items: Product[]
  total: number
  categories: CategoryItem[]
  loading: boolean
  categoriesLoading: boolean
  error?: string | null
}

const initialState: ProductsState = {
  items: [],
  total: 0,
  categories: [],
  loading: false,
  categoriesLoading: false,
  error: null,
}

export const fetchProducts = createAsyncThunk(
  'products/fetch',
  async (params: { limit?: number; skip?: number; sortBy?: string; order?: string }) => {
    const { limit = 12, skip = 0, sortBy, order } = params
    const url = new URL('https://dummyjson.com/products')
    url.searchParams.set('limit', String(limit))
    if (skip) url.searchParams.set('skip', String(skip))
    if (sortBy) {
      url.searchParams.set('sortBy', sortBy)
      if (order) url.searchParams.set('order', order)
    }
    const res = await axios.get(url.toString())
    return res.data
  },
)

export const fetchCategories = createAsyncThunk('products/fetchCategories', async () => {
  const res = await axios.get('https://dummyjson.com/products/categories')
  const data = res.data as Array<{ slug: string; name: string; url: string }> | string[]
  return Array.isArray(data) && data.length > 0 && typeof data[0] !== 'string'
    ? data.map((item) => ({ slug: item.slug, name: item.name }))
    : (data as string[]).map((slug) => ({ slug, name: slug }))
})

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    clear(state) {
      state.items = []
      state.total = 0
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchProducts.pending, (state) => {
      state.loading = true
      state.error = null
    })
    builder.addCase(fetchProducts.fulfilled, (state, action: PayloadAction<any>) => {
      state.loading = false
      state.items = action.payload.products
      state.total = action.payload.total ?? action.payload.products.length
    })
    builder.addCase(fetchProducts.rejected, (state, action) => {
      state.loading = false
      state.error = action.error.message || 'Failed to load products'
    })
    builder.addCase(fetchCategories.pending, (state) => {
      state.categoriesLoading = true
    })
    builder.addCase(fetchCategories.fulfilled, (state, action: PayloadAction<CategoryItem[]>) => {
      state.categoriesLoading = false
      state.categories = action.payload
    })
    builder.addCase(fetchCategories.rejected, (state) => {
      state.categoriesLoading = false
    })
  },
})

export const { clear } = productsSlice.actions
export default productsSlice.reducer
