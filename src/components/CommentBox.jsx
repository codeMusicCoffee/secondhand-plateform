import { useState } from 'react'
import { message } from 'antd'
const CommentBox = ({ comments, onAddComment }) => {
  const [author, setAuthor] = useState('')
  const [content, setContent] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!author.trim() || !content.trim()) return

    try {
      setIsSubmitting(true)
      await onAddComment({ 
        author: author.trim(), 
        content: content.trim() 
      })
      setAuthor('')
      setContent('')

    } catch (error) {
      console.error('Failed to add comment:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="comment-box">
      <h3>留言区</h3>
      <ul className="comment-list">
        {comments.map((comment) => (
          <li key={comment.id} className="comment-item">
            <div className="comment-header">
              <strong>{comment.author}</strong>
              <span>{comment.createdAt}</span>
            </div>
            <p>{comment.content}</p>
          </li>
        ))}
        {comments.length === 0 && <p className="empty">暂无留言，快来占楼～</p>}
      </ul>
      <form className="comment-form" onSubmit={handleSubmit}>
        <input 
          value={author} 
          onChange={(e) => setAuthor(e.target.value)} 
          placeholder="称呼" 
          disabled={isSubmitting}
        />
        <textarea
          rows={2}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="提问或想法..."
          disabled={isSubmitting}
        />
        <button 
          className="primary" 
          type="submit"
          disabled={isSubmitting || !author.trim() || !content.trim()}
        >
          {isSubmitting ? '提交中...' : '提交留言'}
        </button>
      </form>
    </section>
  )
}

export default CommentBox