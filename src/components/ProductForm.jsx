import { useState } from 'react'
    // 用antd组件库做提示语
    import { message } from 'antd'
    
const defaultImage =
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80'

const ProductForm = ({ onSubmit }) => {
  const [title, setTitle] = useState('')
  const [price, setPrice] = useState('')
  const [description, setDescription] = useState('')
  const [contact, setContact] = useState('')
  const [image, setImage] = useState(defaultImage)

  const reset = () => {
    setTitle('')
    setPrice('')
    setDescription('')
    setContact('')
    setImage(defaultImage)
  }

  const handleFileChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') setImage(reader.result)
    }
    reader.readAsDataURL(file)
  }

// 移除 reset() 调用，因为跳转后页面会刷新
const handleSubmit = (event) => {
  event.preventDefault()
  if (!title.trim() || !price) {

    message.warning('请输入标题和价格')
    return
  }

  onSubmit({
    title: title.trim(),
    price: Number(price),
    description: description.trim() || '暂无描述',
    contact: contact.trim() || '未提供联系方式',
    image,
  })
  
  // 移除 reset()，由父组件处理跳转
}

  return (
    <form className="product-form" onSubmit={handleSubmit}>
      <h2>发布闲置</h2>
      <p className="muted">发布后可在“状态管理”中修改售卖状态。</p>
      <label>
        <span>
          标题 <span style={{ color: 'red' }}>*</span>
        </span>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="如：16 寸 MacBook" />
      </label>
      <label>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          价格 (¥) <span style={{ color: 'red' }}>*</span>
        </span>
        <input
          type="number"
          min="0"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="例如：3200"
        />
      </label>
      <label>
        描述
        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="补充成色、配件、交易方式..."
        />
      </label>
      <label>
        联系方式
        <input value={contact} onChange={(e) => setContact(e.target.value)} placeholder="手机号 / 邮箱 / IM" />
      </label>
      <label className="file-label">
        商品图片
        <div className="file-input">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            style={{
              padding: "8px 0",
              border: "none",
              background: "none",
              fontSize: 14,
              cursor: "pointer",
              width: "100%",
            }}
            className="file-upload-input"
          />
          <span>点击或拖拽上传，或保留默认示例</span>
        </div>
        <img className="preview" src={image} alt="商品预览" />
      </label>
      <div className="form-actions">
        <button type="button" className="ghost" onClick={reset}>
          重置
        </button>
        <button type="submit" className="primary">
          发布
        </button>
      </div>
    </form>
  )
}

export default ProductForm

