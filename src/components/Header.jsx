import { Link, useLocation } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { useUserAuth } from '../context/UserAuthContext'
import { useMiembrosTier } from '../hooks/useSupabase.js'
import { Icon } from './Icons.jsx'
import './Header.css'

const primaryLinks = [
    { path: '/', icon: 'home', label: 'Inicio' },
    { path: '/tier-list', icon: 'trophy', label: 'Tier List' },
    { path: '/clips', icon: 'video', label: 'Clips' },
    { path: '/carries', icon: 'user', label: 'Miembros' }
]

const menuGroups = [
    { label: 'Comunidad', icon: 'user', links: [{ path: '/events', icon: 'calendar', label: 'Eventos' }, { path: '/actividad', icon: 'file', label: 'Actividad' }, { path: '/alianzas', icon: 'link', label: 'Alianzas' }] },
    { label: 'Más', icon: 'menu', links: [{ path: '/solicitar-membresia', icon: 'file', label: 'Membresía' }] }
]

function Header({ members }) {
    const location = useLocation()
    const { user, isLoggedIn, logout } = useUserAuth()
    const { data } = useMiembrosTier(Boolean(user) && members === undefined)
    const verifiedMembers = members ?? data
    const [openMenu, setOpenMenu] = useState(null)
    const isVerifiedMember = Boolean(user && verifiedMembers?.some(member => member.usuario_id === user.id))
    const visibleMenuGroups = menuGroups.map(group => ({
        ...group,
        links: group.links.filter(link => link.path !== '/solicitar-membresia' || !isVerifiedMember)
    })).filter(group => group.links.length)

    const activeMenu = useRef(null)

    useEffect(() => {
        setOpenMenu(null)
    }, [location.pathname])

    useEffect(() => {
        if (!openMenu) return

        function closeMenus(event) {
            if (!activeMenu.current?.contains(event.target)) setOpenMenu(null)
        }
        function closeOnEscape(event) {
            if (event.key !== 'Escape' || !openMenu) return
            activeMenu.current?.querySelector('summary')?.focus()
            setOpenMenu(null)
        }
        document.addEventListener('click', closeMenus)
        document.addEventListener('keydown', closeOnEscape)
        return () => {
            document.removeEventListener('click', closeMenus)
            document.removeEventListener('keydown', closeOnEscape)
        }
    }, [openMenu])

    const isActive = path => location.pathname === path || location.pathname.startsWith(path + '/')

    function renderMenu(label, icon, links, mobile = false) {
        const expanded = openMenu === label
        const active = links.some(link => isActive(link.path))
        return (
            <details
                key={label}
                ref={expanded ? activeMenu : null}
                className={mobile ? 'mobile-nav-more' : 'nav-dropdown'}
                open={expanded}
                onBlur={event => {
                    if (!event.currentTarget.contains(event.relatedTarget)) setOpenMenu(null)
                }}
            >
                <summary
                    className={mobile ? 'mobile-nav-link' : undefined}
                    aria-label={label}
                    aria-expanded={expanded}
                    data-active={active}
                    onClick={event => {
                        event.preventDefault()
                        setOpenMenu(expanded ? null : label)
                    }}
                >
                    <Icon name={icon} size={mobile ? 20 : 18} />
                    <span>{mobile ? 'Más' : label}</span>
                </summary>
                <div className={mobile ? 'mobile-nav-menu' : 'nav-dropdown-menu'}>
                    {links.map(link => (
                        <Link
                            key={link.path}
                            to={link.path}
                            onClick={() => setOpenMenu(null)}
                            className={mobile ? 'mobile-nav-link' : undefined}
                            aria-current={isActive(link.path) ? 'page' : undefined}
                        >
                            <Icon name={link.icon} size={mobile ? 20 : 16} />
                            <span>{link.label}</span>
                        </Link>
                    ))}
                </div>
            </details>
        )
    }

    return (
        <>
            <header className="site-header">
            <Link to="/" className="site-brand" aria-label="Community Lou, inicio">
                <span className="site-brand-mark"><Icon name="skull" size={22} /></span>
                <span className="site-brand-name">COMMUNITY LOU</span>
            </Link>

            <div className="mobile-header-actions">
                {isLoggedIn ? (
                    <>
                        <Link to="/profile" className="mobile-header-action" aria-label="Abrir perfil" title="Perfil">
                            <span className="profile-avatar">
                                {user?.avatar_url ? <img src={user.avatar_url} alt="" /> : <Icon name="user" size={17} />}
                            </span>
                        </Link>
                        <button className="mobile-header-action" onClick={logout} aria-label="Cerrar sesión" title="Cerrar sesión">
                            <Icon name="logout" size={18} />
                        </button>
                    </>
                ) : (
                    <Link to="/login" className="mobile-header-action" aria-label="Iniciar sesión" title="Iniciar sesión">
                        <Icon name="user" size={18} />
                    </Link>
                )}
            </div>

            <nav className="site-nav" aria-label="Navegación principal">
                {primaryLinks.map(link => (
                    <Link
                        key={link.path}
                        to={link.path}
                        className={`site-nav-link ${isActive(link.path) ? 'active' : ''}`}
                        aria-label={link.label}
                        aria-current={isActive(link.path) ? 'page' : undefined}
                    >
                        <Icon name={link.icon} size={19} />
                        <span>{link.label}</span>
                    </Link>
                ))}
                {visibleMenuGroups.map(group => renderMenu(group.label, group.icon, group.links))}
            </nav>

            <div className="site-actions">
                {isLoggedIn ? (
                    <Link to="/profile" className="profile-link" aria-label="Abrir perfil">
                        <span className="profile-avatar">
                            {user?.avatar_url
                                ? <img src={user.avatar_url} alt="" />
                                : <Icon name="user" size={17} />}
                        </span>
                        <span className="profile-name">{user?.nombre || 'Perfil'}</span>
                    </Link>
                ) : (
                    <Link to="/login" className="login-link" aria-label="Iniciar sesión">
                        <Icon name="user" size={18} />
                        <span>Entrar</span>
                    </Link>
                )}
                {isLoggedIn && (
                    <button className="icon-action" onClick={logout} aria-label="Cerrar sesión" title="Cerrar sesión">
                        <Icon name="logout" size={18} />
                    </button>
                )}
            </div>

            </header>

        <nav className="mobile-nav" aria-label="Navegación móvil">
                {primaryLinks.map(link => (
                    <Link
                        key={link.path}
                        to={link.path}
                        className={`mobile-nav-link ${isActive(link.path) ? 'active' : ''}`}
                        aria-label={link.label}
                        aria-current={isActive(link.path) ? 'page' : undefined}
                    >
                        <Icon name={link.icon} size={20} />
                        <span>{link.label}</span>
                    </Link>
                ))}
                {renderMenu('Más opciones', 'menu', visibleMenuGroups.flatMap(group => group.links), true)}
                <Link to={isLoggedIn ? '/profile' : '/login'} className="mobile-nav-link" aria-current={isActive(isLoggedIn ? '/profile' : '/login') ? 'page' : undefined}
                    aria-label={isLoggedIn ? "Perfil" : "Iniciar sesión"}>
                    <Icon name="user" size={20} />
                    <span>{isLoggedIn ? "Perfil" : "Entrar"}</span>
                </Link>
            </nav>
        </>
    )
}

export default Header
