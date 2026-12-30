import { Link } from 'react-router'
import { PageHead } from '../components/PageHead'
import { SignalField } from '../components/SignalField'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

interface NotFoundPageProps {
  /** What was not found, e.g. "advisory"; default is a page */
  what?: string
}

export function NotFoundPage({ what = 'page' }: NotFoundPageProps) {
  useDocumentTitle('Not found')
  return (
    <main id="main">
      <PageHead title={`This ${what} does not exist`}>
        The address may be mistyped, or the {what} was removed.
      </PageHead>
      <div className="container page-body">
        <div className="not-found-actions">
          <Link className="button" to="/advisories">Browse all advisories</Link>
          <Link className="button button-secondary" to="/">Go to the home page</Link>
        </div>
        <div className="stage not-found-stage"><SignalField shape="404" /></div>
      </div>
    </main>
  )
}
