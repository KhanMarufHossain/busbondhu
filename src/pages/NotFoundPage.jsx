import { Link } from 'react-router'
import PageContainer from '../components/layout/PageContainer.jsx'

export default function NotFoundPage() {
  return (
    <PageContainer narrow>
      <h1 className="page-title">Page not found</h1>
      <div className="empty-state">
        <p>That route is not part of this prototype.</p>
        <Link className="btn btn--primary" to="/">
          Go home
        </Link>
      </div>
    </PageContainer>
  )
}
