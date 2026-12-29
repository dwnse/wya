import { useState, useEffect, useCallback } from 'react'
import {
    obtenerMiembros,
    obtenerClips,
    obtenerCategoriasClips,
    obtenerCarries,
    obtenerMisClips,
    obtenerMiembrosTier,
    obtenerEstadisticasClan,
    obtenerPuntosPorCategoria,
    obtenerProgresoMiembro,
    obtenerActividadMiembro,
    contarClips
} from '../services/supabaseService'
export function useSupabaseQuery(queryFn, id, enabled = true) {
    const [result, setResult] = useState(null)
    const [revision, setRevision] = useState(0)
    const refetch = useCallback(() => setRevision(value => value + 1), [])

    useEffect(() => {
        if (!enabled) {
            setResult(null)
            return
        }
        let active = true
        queueMicrotask(async () => {
            if (!active) return
            try {
                const data = await queryFn(id)
                if (active) setResult({ id, revision, data, error: null })
            } catch (err) {
                if (active) setResult({ id, revision, data: null, error: err?.message || 'No se pudieron cargar los datos.' })
            }
        })
        return () => { active = false }
    }, [queryFn, id, enabled, revision])

    const current = enabled && result !== null && result.id === id && result.revision === revision
    return {
        data: current ? result.data : null,
        loading: enabled && !current,
        error: current ? result.error : null,
        refetch
    }
}

export function useMiembros() {
    return useSupabaseQuery(obtenerMiembros)
}

export function useMiembrosTier(enabled = true) {
    return useSupabaseQuery(obtenerMiembrosTier, undefined, enabled)
}

export function useEstadisticasClan() {
    return useSupabaseQuery(obtenerEstadisticasClan)
}

export function usePuntosPorCategoria(miembroId) {
    return useSupabaseQuery(obtenerPuntosPorCategoria, miembroId, Boolean(miembroId))
}

export function useProgresoMiembro(miembroId) {
    return useSupabaseQuery(obtenerProgresoMiembro, miembroId, Boolean(miembroId))
}

export function useActividadMiembro(miembroId) {
    return useSupabaseQuery(obtenerActividadMiembro, miembroId, Boolean(miembroId))
}

export function useConteoClips(enabled) {
    return useSupabaseQuery(contarClips, undefined, enabled)
}

export function useClips() {
    return useSupabaseQuery(obtenerClips)
}

export function useCategoriasClips() {
    return useSupabaseQuery(obtenerCategoriasClips)
}

export function useCarries() {
    return useSupabaseQuery(obtenerCarries)
}

export function useMisClips(usuarioId) {
    return useSupabaseQuery(obtenerMisClips, usuarioId, Boolean(usuarioId))
}
export function useClipsAgrupados() {
    const { data: clips, loading, error, refetch } = useClips()

    const clipsAgrupados = clips?.reduce((acc, clip) => {
        const miembroId = clip.miembros?.id || 'sin-miembro'
        const miembroNombre = clip.miembros?.nombre_mostrar || 'Sin asignar'

        if (!acc[miembroId]) {
            acc[miembroId] = {
                miembro: clip.miembros,
                clips: []
            }
        }
        acc[miembroId].clips.push(clip)
        return acc
    }, {})

    return {
        data: clipsAgrupados ? Object.values(clipsAgrupados) : null,
        loading,
        error,
        refetch
    }
}
