import Header from '../components/Header.jsx'
import ErrorMessage from '../components/ErrorMessage.jsx'
import Loading from '../components/Loading.jsx'
import { Icon } from '../components/Icons.jsx'
import { useSupabaseQuery } from '../hooks/useSupabase.js'
import { obtenerActividadFeed, obtenerDesafiosActivos } from '../services/supabaseService.js'
import './PlatformPages.css'

function ActivityPanel({ title, icon, query, empty, children }) {
    return (
        <section className="profile-panel">
            <div className="panel-title">
                <span>{title}</span>
                <Icon name={icon} size={17} />
            </div>
            {query.loading ? <Loading /> : query.error ? (
                <ErrorMessage message="No se pudo cargar esta sección." onRetry={query.refetch} />
            ) : query.data?.length ? (
                <div className="activity-list">
                    {query.data.map(item => (
                        <article className="activity-line" key={item.id}>
                            <span className="activity-dot" />
                            <div><strong>{item.titulo}</strong><small>{children(item)}</small></div>
                        </article>
                    ))}
                </div>
            ) : <div className="panel-empty">{empty}</div>}
        </section>
    )
}

function Community() {
    const activity = useSupabaseQuery(obtenerActividadFeed)
    const challenges = useSupabaseQuery(obtenerDesafiosActivos)

    return (
        <div className="platform-page">
            <Header />
            <main className="platform-main">
                <div className="page-heading">
                    <div>
                        <span className="section-kicker">Comunidad / Actividad</span>
                        <h1>Actividad</h1>
                        <p>Las novedades recientes de Community Lou.</p>
                    </div>
                </div>
                <div className="profile-grid">
                    <ActivityPanel title="Desafíos activos" icon="target" query={challenges} empty="No hay desafíos activos.">
                        {item => [item.descripcion, `${item.recompensa_puntos} pts`].filter(Boolean).join(' · ')}
                    </ActivityPanel>
                    <ActivityPanel title="Feed de actividad" icon="calendar" query={activity} empty="Todavía no hay actividad publicada.">
                        {item => `${item.descripcion || item.miembros?.nombre_mostrar || 'Community Lou'} · ${new Date(item.creado_en).toLocaleString('es-ES')}`}
                    </ActivityPanel>
                </div>
            </main>
        </div>
    )
}

export default Community
