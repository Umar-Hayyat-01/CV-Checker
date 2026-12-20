import { useNavigate } from 'react-router-dom'
import { UploadIcon } from '@/public/icons'
import Button from './Button'
import './EmptyState.css'

export default function EmptyState({ title, text, actionLabel = 'Upload a CV', to = '/app/upload' }) {
  const navigate = useNavigate()
  return (
    <div className="empty">
      <h2>{title}</h2>
      <p>{text}</p>
      <Button icon={UploadIcon} onClick={() => navigate(to)}>{actionLabel}</Button>
    </div>
  )
}
