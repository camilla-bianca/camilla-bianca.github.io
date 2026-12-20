import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Header from '../components/Header'
import './NotFound.css'

// Shown for any address that is not a page of the site (a typo, an old link...)
function NotFound() {
  const { t } = useTranslation()

  // tab title says what happened, restored on unmount
  useEffect(() => {
    const previousTitle = document.title
    document.title = `${t('notFound.message')} · Camilla Bianca`
    return () => { document.title = previousTitle }
  }, [t])

  return (
    <div>
      <Header />
      <main className="not-found">
        <h1 className="not-found-title">{t('notFound.message')}</h1>
        <Link to="/" className="link-accent">{t('projectDetail.backToHome')}</Link>
      </main>
    </div>
  )
}

export default NotFound
