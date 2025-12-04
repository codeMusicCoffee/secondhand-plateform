import { useNavigate } from 'react-router-dom'
import ProductForm from '../components/ProductForm'
import { useProductStore } from '../store/useProductStore'
import { message } from 'antd'

const ProductPublishPage = () => {
  const navigate = useNavigate()
  const addProduct = useProductStore((state) => state.addProduct)

  const handleSubmit = (productData) => {
    addProduct(productData)
    navigate('/') // 跳转到商品列表页面
  }

  return (
    <section className="page-block">
      <header className="page-block__header">
        <div>
          <p className="eyebrow">Create</p>
        </div>
      </header>
      <ProductForm onSubmit={handleSubmit} />
    </section>
  )
}

export default ProductPublishPage