import { Link, useNavigate, useParams } from 'react-router-dom'
import CommentBox from '../components/CommentBox'
import { useProductStore } from '../store/useProductStore'

const ProductDetailPage = () => {
  const { productId } = useParams()
  const navigate = useNavigate()
  // 订阅 products 数组，这样当 products 更新时会触发重新渲染
  const products = useProductStore((state) => state.products)
  const toggleSold = useProductStore((state) => state.toggleSold)
  const addComment = useProductStore((state) => state.addComment)

  // 从 products 数组中查找对应的产品
  const product = products.find((p) => p.id === productId)

  if (!product) {
    return (
      <section className="page-block">
        <p>未找到该商品，返回<Link to="/">首页</Link>继续浏览。</p>
      </section>
    )
  }

  return (
    <section className="page-block detail">
      <header className="page-block__header detail-header">
        <button className="back-icon-btn" type="button" onClick={() => navigate(-1)}>
          <span className="back-icon-btn__circle">←</span>
        </button>
        <div className="detail-title">
          <p className="eyebrow">Detail</p>
          <h2>{product.title}</h2>
        </div>
        <button className="ghost" type="button" onClick={() => toggleSold(product.id)}>
          {product.sold ? '重新上架' : '标记已售'}
        </button>
      </header>

      <div className="detail-body">
        <img src={product.image} alt={product.title} className="detail-image" />
        <div className="detail-meta">
          <div className="detail-price">¥{product.price}</div>
          <dl>
            <dt>描述</dt>
            <dd>{product.description}</dd>
            <dt>联系方式</dt>
            <dd>{product.contact}</dd>
            <dt>当前状态</dt>
            <dd>{product.sold ? '已售出' : '在售中'}</dd>
          </dl>
        </div>
      </div>

      <CommentBox
        comments={product.comments}
        onAddComment={(comment) => addComment(product.id, comment)}
      />
    </section>
  )
}

export default ProductDetailPage

