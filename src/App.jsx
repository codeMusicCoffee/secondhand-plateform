import { createBrowserRouter, NavLink, Outlet, RouterProvider } from 'react-router-dom'
import ProductDetailPage from './pages/ProductDetailPage'
import ProductListPage from './pages/ProductListPage'
import ProductManagePage from './pages/ProductManagePage'
import ProductPublishPage from './pages/ProductPublishPage'
import './App.css'

const Layout = () => {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">内部二手平台</p>
          <h1>Second-Hand Lite</h1>
        </div>
        <p className="subtitle">轻量化的内部二手交易流，聚焦发布、浏览与状态管理。</p>
      </header>

      <nav className="main-nav">
        <NavLink to="/" end>
          商品列表
        </NavLink>
        <NavLink to="/publish">商品发布</NavLink>
        <NavLink to="/manage">状态管理</NavLink>
      </nav>

      <main className="page-container">
        <Outlet />
      </main>
    </div>
  )
}

const NotFound = () => (
  <section className="page-block">
    <h2>页面飞走了</h2>
    <p>请返回首页或检查链接是否正确。</p>
  </section>
)

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <ProductListPage /> },
      { path: 'publish', element: <ProductPublishPage /> },
      { path: 'products/:productId', element: <ProductDetailPage /> },
      { path: 'manage', element: <ProductManagePage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])

function App() {
  return <RouterProvider router={router} />
}

export default App
