import { lazy, Suspense } from 'react'
import Loading from './components/Loading'
import { Routes, Route, Link } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { UserAuthProvider } from './context/UserAuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home.jsx'
const Clips = lazy(() => import('./pages/Clips.jsx'))
const Carries = lazy(() => import('./pages/Carries.jsx'))
const UserAuth = lazy(() => import('./pages/UserAuth.jsx'))
const TierList = lazy(() => import('./pages/TierList.jsx'))
const Events = lazy(() => import('./pages/Events.jsx'))
const Profile = lazy(() => import('./pages/Profile.jsx'))
const MemberRequest = lazy(() => import('./pages/MemberRequest.jsx'))
const Community = lazy(() => import('./pages/Community.jsx'))
const Alliances = lazy(() => import('./pages/Alliances.jsx'))
const AllianceRequest = lazy(() => import('./pages/AllianceRequest.jsx'))
const AllianceCreate = lazy(() => import('./pages/AllianceCreate.jsx'))
const Login = lazy(() => import('./pages/admin/Login.jsx'))
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout.jsx'))
const Dashboard = lazy(() => import('./pages/admin/Dashboard.jsx'))
const AdminMiembros = lazy(() => import('./pages/admin/AdminMiembros.jsx'))
const AdminClips = lazy(() => import('./pages/admin/AdminClips.jsx'))
const AdminCarries = lazy(() => import('./pages/admin/AdminCarries.jsx'))
const AdminUsuarios = lazy(() => import('./pages/admin/AdminUsuarios.jsx'))
const AdminPuntos = lazy(() => import('./pages/admin/AdminPuntos.jsx'))
const AdminEventos = lazy(() => import('./pages/admin/AdminEventos.jsx'))
const AdminSolicitudes = lazy(() => import('./pages/admin/AdminSolicitudes.jsx'))
const AdminCommunity = lazy(() => import('./pages/admin/AdminCommunity.jsx'))
const AdminAlliances = lazy(() => import('./pages/admin/AdminAlliances.jsx'))
const AdminCommunities = lazy(() => import('./pages/admin/AdminCommunities.jsx'))

function App() {
    return (
        <AuthProvider>
            <UserAuthProvider>
                <Suspense fallback={<Loading text="Cargando sección…" />}>
                        <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/clips" element={<Clips />} />
                        <Route path="/tier-list" element={<TierList />} />
                        <Route path="/events" element={<Events />} />
                        <Route path="/actividad" element={<Community />} />
                        <Route path="/profile" element={<Profile />} />
                        <Route path="/profile/:id" element={<Profile />} />
                        <Route path="/solicitar-membresia" element={<MemberRequest />} />
                        <Route path="/alianzas" element={<Alliances />} />
                        <Route path="/alianzas/crear" element={<AllianceCreate />} />
                        <Route path="/alianzas/solicitar" element={<AllianceRequest />} />
                        <Route path="/alianzas/:slug" element={<Alliances />} />
                        <Route path="/carries" element={<Carries />} />
                        <Route path="/login" element={<UserAuth />} />

                        <Route path="/admin/login" element={<Login />} />
                        <Route
                            path="/admin"
                            element={
                                <ProtectedRoute>
                                    <AdminLayout />
                                </ProtectedRoute>
                            }
                            >
                            <Route index element={<Dashboard />} />
                            <Route path="miembros" element={<AdminMiembros />} />
                            <Route path="puntos" element={<AdminPuntos />} />
                            <Route path="eventos" element={<AdminEventos />} />
                            <Route path="clips" element={<AdminClips />} />
                            <Route path="carries" element={<AdminCarries />} />
                            <Route path="usuarios" element={<AdminUsuarios />} />
                            <Route path="solicitudes" element={<AdminSolicitudes />} />
                            <Route path="alianzas" element={<AdminAlliances />} />
                            <Route path="comunidades" element={<AdminCommunities />} />
                            <Route path="actividad" element={<AdminCommunity section="actividad" />} />
                            <Route path="desafios" element={<AdminCommunity section="desafios" />} />
                            <Route path="votos" element={<AdminCommunity section="votos" />} />
                            <Route path="discord" element={<AdminCommunity section="discord" />} />
                        </Route>
                        <Route path="*" element={
                            <main className="empty-state">
                                <h1>Página no encontrada</h1>
                                <Link to="/">Volver al inicio</Link>
                            </main>
                        } />
                    </Routes>
                </Suspense>
            </UserAuthProvider>
        </AuthProvider>
    )
}

export default App
