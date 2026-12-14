import { useEffect, useState } from 'react'
import {
  isAbortError,
  selectMovieTrailer,
  tmdbRequest,
} from '../services/tmdb.js'

const INITIAL_STATE = { key: null, trailer: null, error: null }

export function useMovieTrailer(movieId, enabled = true) {
  const key = movieId !== undefined && movieId !== null ? String(movieId) : null
  const [state, setState] = useState(INITIAL_STATE)
  const [loadingKey, setLoadingKey] = useState(null)

  useEffect(() => {
    if (!enabled || !key) return undefined

    let active = true
    const controller = new AbortController()

    // oxlint-disable-next-line react/set-state-in-effect -- intentional loading flag while the TMDB request runs
    setLoadingKey(key)

    tmdbRequest(`movie/${key}/videos`, {}, { signal: controller.signal })
      .then((data) => {
        if (!active) return
        setState({ key, trailer: selectMovieTrailer(data?.results), error: null })
      })
      .catch((error) => {
        if (!active || isAbortError(error)) return
        setState({ key, trailer: null, error })
      })
      .finally(() => {
        if (active) setLoadingKey((current) => (current === key ? null : current))
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [enabled, key])

  const isCurrent = state.key === key
  const isLoading = enabled && Boolean(key) && loadingKey === key

  return {
    trailer: isCurrent ? state.trailer : null,
    error: isCurrent ? state.error : null,
    loading: enabled ? (isCurrent ? isLoading : Boolean(key)) : false,
  }
}
