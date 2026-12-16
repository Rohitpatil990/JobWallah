const PageHeader = ({ eyebrow, title, description, action }) => (
  <header className="page-header">
    <div className="page-header__copy">
      {eyebrow && <p className="page-eyebrow">{eyebrow}</p>}
      <h1 className="page-title">{title}</h1>
      {description && <p className="page-description">{description}</p>}
    </div>
    {action && <div className="page-header__action">{action}</div>}
  </header>
)

export default PageHeader
