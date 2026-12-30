import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation, useNavigationType } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import WhatsAppButton from './components/WhatsAppButton'
import Home from './pages/Home'
import CartPage from './pages/CartPage'
import ListPage from './pages/ListPage'
import AdminDashboard from './pages/AdminDashboard'
import AdminReviews from './pages/AdminReviews'
import AdminEarnings from './pages/AdminEarnings'
import AdminContent from './pages/AdminContent'
import AdminCategories from './pages/AdminCategories'
import { CategoriesProvider } from './categories'
import AccountPage from './pages/AccountPage'
import WishlistPage from './pages/WishlistPage'
import { WishlistProvider } from './wishlist'
import InfoPage from './pages/InfoPage'
import AdminSettings from './pages/AdminSettings'
import { SettingsProvider } from './settings'
import SearchPage from './pages/SearchPage'
import CheckoutPage from './pages/CheckoutPage'
import OrderSuccess from './pages/OrderSuccess'
import { CartProvider } from './cart'
import ProductPage from './pages/ProductPage'
import Category from './pages/Category'
import Admin from './pages/Admin'
import AdminOrders from './pages/AdminOrders'
import AdminLogin from './pages/AdminLogin'

// Start new pages at the top, but not when going Back
function ScrollToTop() {
  const { pathname } = useLocation()
  const type = useNavigationType()
  useEffect(() => {
    if (type !== 'POP') window.scrollTo(0, 0)
  }, [pathname, type])
  return null
}

// The shop header and footer are not shown in the admin panel
function ShopOnly({ children }) {
  return useLocation().pathname.startsWith('/admin') ? null : children
}

function Main({ children }) {
  const { pathname } = useLocation()
  const sidebar = pathname.startsWith('/admin') && pathname !== '/admin/login'
  return <main className={sidebar ? 'min-h-screen lg:pl-60' : ''}>{children}</main>
}

export default function App() {
  return (
    <CategoriesProvider>
    <SettingsProvider>
    <WishlistProvider>
    <CartProvider>
    <BrowserRouter>
      <ScrollToTop />
      <ShopOnly><Header /></ShopOnly>
      <Main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/category/:slug" element={<Category />} />
          <Route path="/product/:id" element={<ProductPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/shop" element={<ListPage type="shop" />} />
          <Route path="/new-arrivals" element={<ListPage key="new" type="new" />} />
          <Route path="/best-sellers" element={<ListPage key="best" type="best" />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/reviews" element={<AdminReviews />} />
          <Route path="/admin/earnings" element={<AdminEarnings />} />
          <Route path="/admin/content" element={<AdminContent />} />
          <Route path="/admin/categories" element={<AdminCategories />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          {['about', 'contact', 'returns', 'privacy', 'terms'].map((name) => (
            <Route key={name} path={`/${name}`} element={<InfoPage name={name} />} />
          ))}
          <Route path="/admin/settings" element={<AdminSettings />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/order-success" element={<OrderSuccess />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/admin/orders" element={<AdminOrders />} />
          <Route path="/admin/login" element={<AdminLogin />} />
        </Routes>
      </Main>
      <ShopOnly><Footer /><WhatsAppButton /></ShopOnly>
    </BrowserRouter>
    </CartProvider>
    </WishlistProvider>
    </SettingsProvider>
    </CategoriesProvider>
  )
}
