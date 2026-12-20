import './Button.css'

export default function Button({ variant = 'primary', icon: Icon, children, type = 'button', ...rest }) {
  return (
    <button type={type} className={`btn btn-${variant}`} {...rest}>
      {Icon && <Icon size={18} />}
      {children}
    </button>
  )
}
