import Header from '../components/Header.jsx'
import ErrorMessage from '../components/ErrorMessage.jsx'
import Loading from '../components/Loading.jsx'
import { Icon } from '../components/Icons.jsx'
import { useSupabaseQuery } from '../hooks/useSupabase.js'
import { obtenerEventosPublicos } from '../services/supabaseService.js'
import { obtenerEventosAlianza } from '../services/alliancesService.js'
import './PlatformPages.css'

const dateFormat = new Intl.DateTimeFormat('es-ES', { day: '2-digit', month: 'short' })
const timeFormat = new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit' })

function startTime(event) {
    const timestamp = Date.parse(event.fecha_inicio)
    return Number.isFinite(timestamp) ? timestamp : Infinity
}

function EventCard({ event }) {
    const date = new Date(event.fecha_inicio)
    const validDate = event.fecha_inicio && Number.isFinite(date.getTime())
    return (
        <article className="public-event">
            <div className="public-event-date">
                {validDate ? (
                    <time dateTime={date.toISOString()}>
                        <strong>{dateFormat.format(date)}</strong>
                        <span>{timeFormat.format(date)}</span>
                    </time>
                ) : <strong>Fecha por confirmar</strong>}
            </div>
            <div>
                <span className="public-event-type">{event.tipo || 'Evento'}</span>
                <h2>{event.titulo}</h2>
                {event.descripcion && <p>{event.descripcion}</p>}
                <small>{event.ubicacion || 'Próximamente'}</small>
            </div>
        </article>
    )
}

function Events() {
    const regular = useSupabaseQuery(obtenerEventosPublicos)
    const alliances = useSupabaseQuery(obtenerEventosAlianza)
    const events = [
        ...(regular.data ?? []).map(event => ({ ...event, source: 'community' })),
        ...(alliances.data ?? []).map(event => ({
            ...event,
            source: 'alliance',
            tipo: event.tipo ? `Alianza · ${event.tipo}` : 'Alianza',
            ubicacion: event.ubicacion || 'Evento compartido'
        }))
    ].sort((a, b) => startTime(a) - startTime(b))
    const loading = regular.loading || alliances.loading
    const failed = regular.error || alliances.error

    function retry() {
        if (regular.error) regular.refetch()
        if (alliances.error) alliances.refetch()
    }

    return (
        <div className="platform-page">
            <Header />
            <main className="platform-main">
                <div className="page-heading">
                    <div>
                        <span className="section-kicker">Comunidad / Agenda</span>
                        <h1>Eventos</h1>
                        <p>Próximos eventos de Community Lou y sus comunidades aliadas.</p>
                    </div>
                </div>
                {events.length > 0 && (
                    <div className="public-events">
                        {events.map(event => <EventCard key={`${event.source}-${event.id}`} event={event} />)}
                    </div>
                )}
                {loading && <Loading text="Cargando eventos…" />}
                {failed && (
                    <ErrorMessage
                        message={regular.error && alliances.error ? 'No se pudieron cargar los eventos.'
                            : regular.error ? 'No se pudieron cargar los eventos de Community Lou.'
                                : 'No se pudieron cargar los eventos de las alianzas.'}
                        onRetry={retry}
                    />
                )}
                {!loading && !failed && !events.length && (
                    <div className="empty-state">
                        <Icon name="calendar" size={30} />
                        <p>Los próximos eventos aparecerán aquí.</p>
                    </div>
                )}
            </main>
        </div>
    )
}

export default Events
