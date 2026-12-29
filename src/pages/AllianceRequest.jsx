import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import ErrorMessage from '../components/ErrorMessage.jsx'
import { useSupabaseQuery } from '../hooks/useSupabase.js'
import Header from '../components/Header.jsx'
import { Icon } from '../components/Icons.jsx'
import { useUserAuth } from '../context/UserAuthContext.jsx'
import { obtenerComunidades, obtenerMisComunidades, solicitarAlianza } from '../services/alliancesService.js'
import './Alliances.css'

export default function AllianceRequest() {
    const { user, loading } = useUserAuth()
    const [searchParams] = useSearchParams()
    if (loading) return <div role="status" className="empty-state">Verificando sesión…</div>
    return <AllianceForm key={`${user?.id}:${searchParams.get("objetivo")}`} user={user} />
}

function AllianceForm({ user }) {
    const isLoggedIn = Boolean(user)
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const available = useSupabaseQuery(obtenerComunidades, undefined, Boolean(user))
    const owned = useSupabaseQuery(obtenerMisComunidades, user?.id, Boolean(user))
    const communities = available.data ?? []
    const ownCommunities = owned.data ?? []
    const [form, setForm] = useState({ comunidad_objetivo_id: searchParams.get('objetivo') || '', mensaje: '' })
    const loading = available.loading || owned.loading
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState('')
    const [error, setError] = useState('')

    useEffect(() => {
        if (!message) return
        const timer = setTimeout(() => navigate('/alianzas'), 1200)
        return () => clearTimeout(timer)
    }, [message, navigate])

    async function submit(event) {
        event.preventDefault()
        if (saving || message || !ownCommunity || !target) return
        setSaving(true)
        setError('')
        setMessage('')
        try {
            if (String(ownCommunity.id) === String(form.comunidad_objetivo_id)) {
                throw new Error('No puedes solicitar una alianza a tu propia comunidad.')
            }
            await solicitarAlianza({ ...form, comunidad_solicitante_id: ownCommunity.id })
            setMessage('Solicitud enviada. El clan objetivo recibirá la petición para revisarla.')
        } catch (requestError) {
            setError(requestError.message || 'No se pudo enviar la solicitud')
        } finally {
            setSaving(false)
        }
    }

    const ownCommunity = ownCommunities[0]
    const target = communities.find(item => String(item.id) === String(form.comunidad_objetivo_id))
    const targetIsOwnCommunity = ownCommunity && String(ownCommunity.id) === String(form.comunidad_objetivo_id)

    return <div className="platform-page alliances-page"><Header /><main className="platform-main alliance-request-page"><Link className="back-link" to="/alianzas"><Icon name="chevronRight" size={15} className="rotated" /> Volver a alianzas</Link><div className="page-heading"><div><span className="section-kicker">Red competitiva</span><h1>Solicitar alianza</h1><p>Tu comunidad y el clan objetivo se rellenan automáticamente.</p></div></div>{loading ? <div className="empty-state">Cargando clanes...</div> : !isLoggedIn ? <div className="empty-state"><p>Inicia sesión para solicitar una alianza.</p><Link className="discord-cta" to="/login" state={{ from: "/alianzas/solicitar?" + searchParams.toString() }}>Iniciar sesión</Link></div> : available.error || owned.error ? (
        <ErrorMessage message="No se pudieron consultar tus clanes y alianzas." onRetry={() => {
            if (available.error) available.refetch()
            if (owned.error) owned.refetch()
        }} />
    ) : !ownCommunities.length ? <div className="empty-state"><p>Primero debes crear tu comunidad para solicitar alianzas.</p><Link className="discord-cta" to="/alianzas/crear">Crear comunidad</Link></div> : <form className="alliance-form" onSubmit={submit}><label>Tu clan<input value={ownCommunity.nombre} readOnly /></label><label>Clan objetivo<select required value={form.comunidad_objetivo_id} onChange={event => setForm({ ...form, comunidad_objetivo_id: event.target.value })}><option value="">Seleccionar clan</option>{communities.filter(item => String(item.id) !== String(ownCommunity.id)).map(item => <option value={item.id} key={item.id}>{item.nombre}</option>)}</select></label>{targetIsOwnCommunity && <p className="request-error" role="alert">No puedes solicitar una alianza a tu propia comunidad.</p>}<label>Mensaje<textarea required minLength={20} maxLength={1000} value={form.mensaje} onChange={event => setForm({ ...form, mensaje: event.target.value })} placeholder="Explica brevemente la colaboración propuesta." /></label>{error && <p className="request-error" role="alert">{error}</p>}{message && <p className="request-success" role="status">{message}</p>}<button className="discord-cta" type="submit" disabled={saving || Boolean(message) || !target || targetIsOwnCommunity}>{saving ? 'Enviando...' : 'Enviar solicitud'} <Icon name="externalLink" size={15} /></button></form>}</main></div>
}
