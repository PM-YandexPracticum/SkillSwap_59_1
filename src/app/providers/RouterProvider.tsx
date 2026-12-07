import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { ErrorBoundary } from 'react-error-boundary'
import { ROUTES } from '@/shared/lib/constants'
import { MainLayout } from '@/app/layouts/MainLayout'
import { AuthLayout } from '@/app/layouts/AuthLayout'
import { PrivateRoute } from '@/features/auth'
import ServerErrorPage from '@/pages/ServerErrorPage'

const CatalogPage = lazy(() => import('@/pages/CatalogPage'))
const SkillPage = lazy(() => import('@/pages/SkillPage'))
const ProfilePage = lazy(() => import('@/pages/ProfilePage'))
const FavoritesPage = lazy(() => import('@/pages/FavoritesPage'))
const AllSkillsPage = lazy(() => import('@/pages/AllSkillsPage'))
const AboutProject = lazy(() => import('@/pages/AboutProject'))
const CreateSkillPage = lazy(() => import('@/pages/CreateSkillPage'))
const LoginPage = lazy(() => import('@/pages/LoginPage'))
const RegisterPage = lazy(() => import('@/pages/RegisterPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))

export function AppRouter() {
  return (
    <ErrorBoundary
      fallbackRender={({ resetErrorBoundary }) => (
        <BrowserRouter>
          <Routes>
            <Route element={<MainLayout />}>
              <Route
                path="*"
                element={
                  <ServerErrorPage
                    onHome={() => {
                      window.history.replaceState(null, '', ROUTES.HOME)
                      resetErrorBoundary()
                    }}
                  />
                }
              />
            </Route>
          </Routes>
        </BrowserRouter>
      )}
    >
      <BrowserRouter>
        <Suspense fallback={<div>Загрузка...</div>}>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path={ROUTES.HOME} element={<CatalogPage />} />
              <Route path={ROUTES.SERVER_ERROR} element={<ServerErrorPage />} />
              <Route path={ROUTES.SKILL} element={<SkillPage />} />
              <Route path={ROUTES.ALL_SKILLS} element={<AllSkillsPage />} />
              <Route path={ROUTES.ABOUT} element={<AboutProject />} />

              {/* Защищённые маршруты */}
              <Route element={<PrivateRoute />}>
                <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
                <Route path={ROUTES.FAVORITES} element={<FavoritesPage />} />
                <Route path={ROUTES.CREATE} element={<CreateSkillPage />} />
              </Route>

              <Route path="*" element={<NotFoundPage />} />
            </Route>

            {/* Страницы c упрощенным Header и без Footer */}
            <Route element={<AuthLayout />}>
              <Route path={ROUTES.LOGIN} element={<LoginPage />} />
              <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ErrorBoundary>
  )
}
