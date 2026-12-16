const statusClassNames = {
  Applied: 'status-pill--applied',
  Interview: 'status-pill--interview',
  Offer: 'status-pill--offer',
  Rejected: 'status-pill--rejected'
}

const StatusBadge = ({ status }) => (
  <span className={`status-pill ${statusClassNames[status] || 'status-pill--applied'}`}>
    {status}
  </span>
)

export default StatusBadge
