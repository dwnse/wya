import { Link } from 'react-router-dom'
import Header from '../components/Header.jsx'
import Footer from '../components/Footer.jsx'
import { Icon } from '../components/Icons.jsx'
import { useConteoClips, useMiembrosTier, useEstadisticasClan } from '../hooks/useSupabase.js'
import { useUserAuth } from '../context/UserAuthContext.jsx'
import './Home.css'

const sections = [
    { id: 'tier', label: 'Tier List', detail: 'Ranking de jugadores', icon: 'trophy', path: '/tier-list' },
    { id: 'clips', label: 'Clips', detail: 'Jugadas de la comunidad', icon: 'video', path: '/clips' },
    { id: 'clan', label: 'Miembros', detail: 'Conoce al equipo', icon: 'user', path: '/carries' },
    { id: 'events', label: 'Eventos', detail: 'Próximos desafíos', icon: 'calendar', path: '/events' }
]

const numberFormat = new Intl.NumberFormat('es-ES')

function Home() {
    const { user } = useUserAuth()
    const ranking = useMiembrosTier()
    const stats = useEstadisticasClan()
    const clips = useConteoClips(!stats.loading && stats.data?.clips_publicados == null)
    const members = ranking.data ?? []
    const leader = members.reduce((best, member) =>
        !best || Number(member.puntos_totales || 0) > Number(best.puntos_totales || 0) ? member : best, null)
    const verified = user && members.some(member => member.usuario_id === user.id)
    const totals = [
        ['Miembros activos', stats.data?.miembros_activos ?? ranking.data?.length],
        ['Puntos acumulados', stats.data?.puntos_acumulados ?? ranking.data?.reduce(
            (sum, member) => sum + Number(member.puntos_totales || 0), 0)],
        ['Clips publicados', stats.data?.clips_publicados ?? clips.data]
    ]
    const incomplete = ranking.error || stats.error || clips.error

    function retry() {
        if (ranking.error) ranking.refetch()
        if (stats.error) stats.refetch()
        if (clips.error) clips.refetch()
    }

    return (
        <div className="home">
            <a className="skip-link" href="#home-main" onClick={event => {
                event.preventDefault()
                document.getElementById('home-main').focus()
            }}>Saltar al contenido</a>
            <Header members={ranking.data} />
            <main id="home-main" className="home-main" tabIndex={-1}>
                <section className="hero-stage" aria-labelledby="home-title">
                    <img className="hero-art" src={`${import.meta.env.BASE_URL}images/bg1.jpg`}
                        alt="" width="2560" height="1600" fetchPriority="high" />
                    <div className="hero-copy">
                        <p className="section-kicker">Comunidad competitiva</p>
                        <h1 id="home-title">Community<br />Lou<span>.</span></h1>
                        <div className="hero-actions">
                            <a className="discord-cta" href="https://discord.gg/JGUMP3QFa" target="_blank" rel="noopener noreferrer">
                                <Icon name="discord" size={20} /> Entrar al Discord
                                <Icon name="externalLink" size={15} />
                            </a>
                            {!ranking.loading && !verified && (!user || !ranking.error) && <Link className="membership-cta" to="/solicitar-membresia">
                                Solicitar membresía <Icon name="chevronRight" size={16} />
                            </Link>}
                        </div>
                    </div>
                </section>
                <nav className="home-sections" aria-label="Explora la comunidad">
                    {sections.map(section => (
                        <Link key={section.id} to={section.path}>
                            <Icon name={section.icon} size={24} />
                            <div><strong>{section.label}</strong><span>{section.detail}</span></div>
                            <Icon name="chevronRight" size={18} />
                        </Link>
                    ))}
                </nav>
                <section className="clan-snapshot" aria-label="Estado de la comunidad" aria-live="polite">
                    <dl>
                        {totals.map(([label, value]) => (
                            <div key={label}>
                                <dt>{label}</dt>
                                <dd>{value == null ? '—' : numberFormat.format(value)}</dd>
                            </div>
                        ))}
                    </dl>
                    <div className="featured-player">
                        <span><Icon name="crown" size={17} /> Líder en puntos</span>
                        {leader ? <Link to={`/profile/${encodeURIComponent(leader.miembro_id)}`}>
                            <strong>{leader.nombre_mostrar}</strong>
                            <span>{numberFormat.format(leader.puntos_totales || 0)} puntos</span>
                        </Link> : <strong>{ranking.loading ? 'Cargando…' : ranking.error ? 'Sin conexión' : 'Sin jugadores'}</strong>}
                    </div>
                    {incomplete && <p className="snapshot-error">
                        Algunos datos pueden estar incompletos.
                        <button onClick={retry}>Reintentar</button>
                    </p>}
                </section>
            </main>
            <Footer />
        </div>
    )
}

export default Home
