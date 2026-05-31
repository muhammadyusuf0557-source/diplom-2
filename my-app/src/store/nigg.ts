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
}

interface ProductsState {
  items: Product[]
  total: number
  loading: boolean
  error?: string | null
}

const initialState: ProductsState = {
  items: [],
  total: 0,
  loading: false,
  error: null,
}

export const fetchProducts = createAsyncThunk(
  'products/fetch',
  async (params: { limit?: number; skip?: number; sortBy?: string; order?: string }) => {
    const { limit = 12, skip = 0, sortBy, order } = params
    const url = new URL('https://dummyjson.com/products')
    url.searchParams.set('limit', String(limit))
    if (skip) url.searchParams.set('skip', String(skip))
    if (sortBy) url.searchParams.set('sortBy', sortBy)
    if (order) url.searchParams.set('order', order)
    const res = await axios.get(url.toString())
    return res.data
  },
)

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
  },
})

export const { clear } = productsSlice.actions
export default productsSlice.reducer
