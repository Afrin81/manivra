import { BrowserRouter, Routes, Route, useParams } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import Home from './pages/Home'

function Category() {
  const { slug } = useParams()
  return <h1 className="font-display text-4xl text-center py-24 capitalize">{slug}: products coming soon</h1>
}

export default function App() {
  return (
    <BrowserRouter>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/category/:slug" element={<Category />} />
        </Routes>
      </main>
      <Footer />
    </BrowserRouter>
  )
}
