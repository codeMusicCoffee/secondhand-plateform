import { useMemo, useState } from 'react'
import { useProductStore } from '../store/useProductStore'
import { Modal } from 'antd'

const ProductManagePage = () => {
  const [filter, setFilter] = useState('all')
  const { products, toggleSold, deleteProduct } = useProductStore()

  const filtered = useMemo(() => {
    if (filter === 'sold') return products.filter((item) => item.sold)
    if (filter === 'available') return products.filter((item) => !item.sold)
    return products
  }, [products, filter])

  // 删除操作 with AntD 的确认弹窗
  const handleDelete = (item) => {
    Modal.confirm({
      title: `确定删除「${item.title}」吗？`,
      content: '该操作不可恢复。',
      okText: '删除',
      okType: 'danger',
      cancelText: '取消',
      centered: true,              // 让弹窗居中显示，不带底部上浮出场效果
      transitionName: '',          // 去除弹窗动画
      // maskTransitionName: '',      // 去除遮罩动画
      maskStyle: { backdropFilter: 'none' }, // 禁用背景模糊
      onOk() {
        deleteProduct(item.id)
      }
    })
  }

  return (
    <section className="page-block">
      <header className="page-block__header">
        <div>
          <p className="eyebrow">Manage</p>
          <h2>状态管理</h2>
        </div>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">全部</option>
          <option value="available">在售</option>
          <option value="sold">已售</option>
        </select>
      </header>

      <div className="manage-table">
        <div className="manage-row manage-row--head">
          <span>商品</span>
          <span>价格</span>
          <span>状态</span>
          <span>操作</span>
        </div>

        {filtered.map((item) => (
          <div key={item.id} className="manage-row">
            <span>{item.title}</span>
            <span>¥{item.price}</span>
            <span className={item.sold ? 'tag sold' : 'tag available'}>
              {item.sold ? '已售出' : '在售'}
            </span>
            <div>
              <button
                className="ghost"
                type="button"
                onClick={() => toggleSold(item.id)}
              >
                {item.sold ? '重新上架' : '标记已售'}
              </button>
              <button
                className="ghost"
                type="button"
                style={{
                  marginLeft: 8,
                  color: '#888',
                  borderColor: '#aaa',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4
                }}
                onClick={() => handleDelete(item)}
                title="删除"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{verticalAlign: 'middle'}} xmlns="http://www.w3.org/2000/svg">
                  <path d="M3.5 4.5h9M6 6.5v5M10 6.5v5M6.5 1.5h3a1 1 0 0 1 1 1V3.5h-5V2.5a1 1 0 0 1 1-1Z" stroke="#888" strokeWidth="1.2" strokeLinecap="round"/>
                  <rect x="3.5" y="4.5" width="9" height="9" rx="1" stroke="#888" strokeWidth="1.2"/>
                </svg>
                删除
              </button>
            </div>
          </div>
        ))}

        {filtered.length === 0 && <p className="empty">暂无商品，尝试切换筛选条件。</p>}
      </div>
    </section>
  )
}

export default ProductManagePage

