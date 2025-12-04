import { Link } from 'react-router-dom'

const ProductCard = ({ product, onToggleSold, showManage }) => {
  return (
    <article className={`product-card ${product.sold ? 'is-sold' : ''}`}>
      <Link to={`/products/${product.id}`} className="product-card__media">
        <img src={product.image} alt={product.title} loading="lazy" />
        {product.sold && <span className="product-card__badge">已售出</span>}
      </Link>
      <div className="product-card__body">
        <header>
          <h3>{product.title}</h3>
          <p className="price">¥{product.price}</p>
        </header>
        <p className="description" title={product.description}>
          {product.description}
        </p>
        <footer>
          <small>{product.contact}</small>
          {showManage && (
            <button className="ghost" type="button" onClick={() => onToggleSold(product.id)}>
              {product.sold ? '标记在售' : '标记已售'}
            </button>
          )}
        </footer>
      </div>
    </article>
  )
}

export default ProductCard

