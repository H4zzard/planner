import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { applyTheme } from '@/theme/themes'
import { useStore } from '@/store'
import { Layout } from '@/app/Layout'
import { Onboarding } from '@/app/Onboarding'
import { AuthGate } from '@/app/AuthGate'

const Today = lazy(() => import('@/modules/today/Today'))
const Week = lazy(() => import('@/modules/week/Week'))
const Projects = lazy(() => import('@/modules/projects/Projects'))
const Notes = lazy(() => import('@/modules/notes/Notes'))
const Meals = lazy(() => import('@/modules/meals/Meals'))
const Kids = lazy(() => import('@/modules/kids/Kids'))
const HomeCare = lazy(() => import('@/modules/home/HomeCare'))
const Money = lazy(() => import('@/modules/money/Money'))
const Travel = lazy(() => import('@/modules/travel/Travel'))
const People = lazy(() => import('@/modules/people/People'))
const Goals = lazy(() => import('@/modules/goals/Goals'))
const Vision = lazy(() => import('@/modules/vision/Vision'))
const Bucket = lazy(() => import('@/modules/bucket/Bucket'))
const Challenges = lazy(() => import('@/modules/challenges/Challenges'))
const Library = lazy(() => import('@/modules/library/Library'))
const Profile = lazy(() => import('@/modules/profile/Profile'))
const Landing = lazy(() => import('@/landing/Landing'))

/** Mantém CSS variables, modo escuro, fonte e animações em sincronia com o perfil. */
function ThemeSync() {
  const { themeId, mode, customColor, fontScale, reduceMotion } = useStore((s) => s.profile)
  useEffect(() => {
    applyTheme(themeId, mode, customColor)
    if (mode !== 'auto') return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const on = () => applyTheme(themeId, mode, customColor)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [themeId, mode, customColor])
  useEffect(() => {
    document.documentElement.style.setProperty('--font-scale', String(fontScale))
    document.documentElement.classList.toggle('reduce-motion', reduceMotion)
  }, [fontScale, reduceMotion])
  return null
}

const Loading = () => (
  <div className="grid min-h-[50vh] place-items-center">
    <span className="size-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
  </div>
)

function Planner() {
  const onboarded = useStore((s) => s.profile.onboarded)
  if (!onboarded) return <Onboarding />
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Today />} />
        <Route path="semana" element={<Week />} />
        <Route path="projetos" element={<Projects />} />
        <Route path="notas" element={<Notes />} />
        <Route path="cardapio" element={<Meals />} />
        <Route path="criancas" element={<Kids />} />
        <Route path="casa" element={<HomeCare />} />
        <Route path="financas" element={<Money />} />
        <Route path="viagens" element={<Travel />} />
        <Route path="pessoas" element={<People />} />
        <Route path="metas" element={<Goals />} />
        <Route path="vision-board" element={<Vision />} />
        <Route path="bucket-list" element={<Bucket />} />
        <Route path="desafios" element={<Challenges />} />
        <Route path="biblioteca" element={<Library />} />
        <Route path="perfil" element={<Profile />} />
        <Route path="*" element={<Today />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeSync />
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="/vendas" element={<Landing />} />
          <Route
            path="/*"
            element={
              <AuthGate>
                <Planner />
              </AuthGate>
            }
          />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
