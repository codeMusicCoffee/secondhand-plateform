import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { useProductStore } from '../store/useProductStore'

const ProductListPage = () => {
  const [keyword, setKeyword] = useState('')
  const { products } = useProductStore()

  const filtered = useMemo(() => {
    if (!keyword.trim()) return products
    const query = keyword.trim().toLowerCase()
    return products.filter(
      (item) =>
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.contact.toLowerCase().includes(query)
    )
  }, [products, keyword])

  return (
    <section className="page-block">
      <header className="page-block__header">
        <div>
          <p className="eyebrow">Browse</p>
          <h2>商品列表</h2>
        </div>
        <Link className="ghost" to="/publish">
          发布闲置
        </Link>
      </header>

      <div className="search-bar">
        <input placeholder="搜索标题 / 描述 / 联系方式" value={keyword} onChange={(e) => setKeyword(e.target.value)} />
        <span className="muted">共 {filtered.length} 件</span>
      </div>

      <div className="product-grid">
        {filtered.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
      {filtered.length === 0 && <p className="empty">未找到匹配商品，可尝试其他关键词。</p>}
    </section>
  )
}

export default ProductListPage

