import { Routes, Route, Link } from 'react-router-dom'
import Home from './pages/Home'
import ProductPage from './pages/ProductPage'
// removed legacy CSS import to avoid stale layout conflicts

function App() {
  return (
    <div>
      <header className="app-header">
        <Link to="/">Ultra Market</Link>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/product/:id" element={<ProductPage />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
