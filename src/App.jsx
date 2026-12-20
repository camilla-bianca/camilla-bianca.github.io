import { Routes, Route, Navigate, useParams } from 'react-router-dom'
import Home from './pages/Home'
import ProjectDetail from './pages/ProjectDetail'
import NotFound from './pages/NotFound'

// Forces a full remount of ProjectDetail on slug change, so all internal
// state (animations, hero, lightbox) resets cleanly between projects.
function ProjectDetailRoute() {
  const { slug } = useParams()
  return <ProjectDetail key={slug} />
}

// The old Italian URLs (/progetti/<slug>) keep working: they redirect to /projects/<slug>
function LegacyProjectRedirect() {
  const { slug } = useParams()
  return <Navigate to={`/projects/${slug}`} replace />
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/projects/:slug" element={<ProjectDetailRoute />} />
      <Route path="/progetti/:slug" element={<LegacyProjectRedirect />} />
      {/* The project list is a section of the home page, there is no page for it */}
      <Route path="/projects" element={<Navigate to="/" replace />} />
      <Route path="/progetti" element={<Navigate to="/" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App