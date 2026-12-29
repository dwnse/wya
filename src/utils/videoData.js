export function safeExternalUrl(url) {
    if (!url) return null

    let parsedUrl
    try {
        parsedUrl = new URL(url)
    } catch {
        return null
    }

    if (!['https:', 'http:'].includes(parsedUrl.protocol) || parsedUrl.username || parsedUrl.password) return null
    return parsedUrl.href
}

export function getVideoData(url) {
    const safeUrl = safeExternalUrl(url)
    if (!safeUrl) return null
    const parsedUrl = new URL(safeUrl)
    const hostname = parsedUrl.hostname.toLowerCase()
    const pathname = parsedUrl.pathname

    if (hostname === 'youtube.com' || hostname.endsWith('.youtube.com') || hostname === 'youtu.be') {
        let videoId = null
        if (pathname.startsWith('/embed/')) videoId = pathname.split('/')[2]
        else if (hostname === 'youtu.be') videoId = pathname.split('/')[1]
        else if (pathname.startsWith('/shorts/')) videoId = pathname.split('/')[2]
        else if (pathname === '/watch') videoId = parsedUrl.searchParams.get('v')

        return videoId && /^[a-zA-Z0-9_-]+$/.test(videoId)
            ? { type: 'iframe', src: `https://www.youtube.com/embed/${videoId}` }
            : null
    }

    if (hostname === 'medal.tv' || hostname.endsWith('.medal.tv')) {
        const segments = pathname.split('/').filter(Boolean)
        const clipIndex = segments.findIndex(segment => segment === 'clips' || segment === 'clip')
        const clipId = clipIndex >= 0 ? segments[clipIndex + 1] : null

        if (clipId) {
            return { type: 'external', src: safeUrl }
        }

        return null
    }

    if (/\.(mp4|webm|ogg|mov)(\?|$)/i.test(url) || hostname === 'cdn.discordapp.com') {
        return { type: 'video', src: safeUrl }
    }

    return null
}
