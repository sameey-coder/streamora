// TMDB API service - https://developer.themoviedb.org/docs/getting-started
const TMDB_BASE_URL = 'https://api.themoviedb.org/3'
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/'

const TMDB_API_KEY = import.meta.env.VITE_TMDB_API_KEY

const DEFAULT_TTL_MS = 60_000
const MAX_CACHE_ENTRIES = 60

export const MISSING_API_KEY_MESSAGE =
  'TMDB API key is missing. Add VITE_TMDB_API_KEY to your .env file and restart the dev server.'

export { TMDB_BASE_URL, TMDB_IMAGE_BASE_URL }

const responseCache = new Map()
const inFlightRequests = new Map()

export function tmdbImageUrl(path, size = 'w500') {
  if (!path) return null
  return `${TMDB_IMAGE_BASE_URL}${size}${path}`
}

const TRAILER_TYPES = new Set(['trailer', 'teaser'])

function trailerScore(video) {
  const type = String(video?.type ?? '').trim().toLowerCase()
  let score = 0

  if (type === 'trailer') score += 4
  else if (type === 'teaser') score += 2

  if (video.official) score += 2
  if (video.iso_639_1 === 'en') score += 1
  if (video.published_at) score += 1

  return score
}

export function selectMovieTrailer(videos) {
  if (!Array.isArray(videos)) return null

  const candidates = videos.filter((video) => {
    if (!video || video.site !== 'YouTube' || !video.key) return false
    return TRAILER_TYPES.has(String(video.type ?? '').trim().toLowerCase())
  })

  if (candidates.length === 0) return null

  return candidates
    .slice()
    .sort((a, b) => trailerScore(b) - trailerScore(a))[0]
}

export function youtubeEmbedUrl(key, { autoplay = true, muted = false, controls = true, loop = false } = {}) {
  if (!key) return null

  const params = new URLSearchParams({
    autoplay: autoplay ? '1' : '0',
    mute: muted ? '1' : '0',
    controls: controls ? '1' : '0',
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
    enablejsapi: '1',
  })

  const origin = typeof window !== 'undefined' ? window.location.origin : null
  if (origin) params.set('origin', origin)

  if (loop) {
    params.set('loop', '1')
    params.set('playlist', key)
  }

  return `https://www.youtube.com/embed/${key}?${params.toString()}`
}

export function sendYouTubeCommand(iframe, func) {
  if (!iframe?.contentWindow) return
  iframe.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args: [] }), '*')
}

export function isYouTubePlayerReady(event, iframe) {
  if (event.source !== iframe?.contentWindow) return false
  let data = event.data
  if (typeof data === 'string') {
    try {
      data = JSON.parse(data)
    } catch {
      return false
    }
  }
  return data?.event === 'onReady' || (data?.event === 'infoDelivery' && data?.info?.playerState === 5)
}

function createAbortError() {
  return new DOMException('The request was aborted.', 'AbortError')
}

export function isAbortError(error) {
  return error?.name === 'AbortError'
}

export function tmdbUrl(endpoint, params = {}) {
  if (!TMDB_API_KEY) return null

  const url = new URL(`${TMDB_BASE_URL}/${endpoint.replace(/^\/+/, '')}`)

  const entries = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))

  for (const [key, value] of entries) {
    url.searchParams.set(key, String(value))
  }

  url.searchParams.set('api_key', TMDB_API_KEY)

  return url.toString()
}

function pruneCache() {
  if (responseCache.size <= MAX_CACHE_ENTRIES) return

  const now = Date.now()
  for (const [url, entry] of responseCache) {
    if (entry.expiresAt <= now) {
      responseCache.delete(url)
    }
  }
}

async function fetchJson(url) {
  const response = await fetch(url)

  if (!response.ok) {
    const body = await response.json().catch(() => null)
    const message = body?.status_message || response.statusText
    throw new Error(`TMDB request failed (${response.status}): ${message}`)
  }

  return response.json()
}

function shareRequest(url, ttl) {
  const cached = responseCache.get(url)

  if (cached && cached.expiresAt > Date.now()) {
    return Promise.resolve(cached.data)
  }

  let pending = inFlightRequests.get(url)

  if (!pending) {
    pending = fetchJson(url)
    inFlightRequests.set(url, pending)

    pending.then(
      (data) => {
        responseCache.set(url, { data, expiresAt: Date.now() + ttl })
        pruneCache()
      },
      () => {},
    )

    const release = () => inFlightRequests.delete(url)
    pending.then(release, release)
  }

  return pending
}

function withAbort(promise, signal) {
  if (!signal) return promise
  if (signal.aborted) return Promise.reject(createAbortError())

  return new Promise((resolve, reject) => {
    const onAbort = () => reject(createAbortError())
    signal.addEventListener('abort', onAbort, { once: true })

    promise.then(
      (value) => {
        signal.removeEventListener('abort', onAbort)
        resolve(value)
      },
      (error) => {
        signal.removeEventListener('abort', onAbort)
        reject(error)
      },
    )
  })
}

export async function tmdbRequest(endpoint, params = {}, options = {}) {
  const { signal, cache: useCache = true, ttl = DEFAULT_TTL_MS } = options

  if (!TMDB_API_KEY) {
    throw new Error(MISSING_API_KEY_MESSAGE)
  }

  const url = tmdbUrl(endpoint, params)

  return withAbort(useCache ? shareRequest(url, ttl) : fetchJson(url), signal)
}

export function clearTmdbCache() {
  responseCache.clear()
}