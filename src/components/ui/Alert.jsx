import { AlertIcon } from '@/public/icons'
import './Alert.css'

export default function Alert({ tone = 'error', children }) {
  return (
    <div className={`alert alert-${tone}`} role="alert">
      <AlertIcon size={18} />
      <span>{children}</span>
    </div>
  )
}
