const Button = ({
  children,
  variant = 'primary',
  className = '',
  type = 'button',
  ...props
}) => (
  <button
    type={type}
    className={`ui-button ui-button--${variant} ${className}`.trim()}
    {...props}
  >
    {children}
  </button>
)

export default Button
