import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useMediaQuery } from '../../hooks/useMediaQuery.js'
import { useMovieTrailer } from '../../hooks/useMovieTrailer.js'
import { moviePath } from '../../routes/paths.js'
import { isYouTubePlayerReady, sendYouTubeCommand, youtubeEmbedUrl } from '../../services/tmdb.js'
import Button from '../ui/Button.jsx'
import FavouriteButton from './FavouriteButton.jsx'
import TmdbImage from './TmdbImage.jsx'
import TrailerModal from './TrailerModal.jsx'

function PlayIcon({ className = 'size-3.5' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M8 5.14v13.72a1 1 0 0 0 1.5.86l11-6.86a1 1 0 0 0 0-1.72l-11-6.86A1 1 0 0 0 8 5.14z" />
    </svg>
  )
}

function VolumeIcon({ muted }) {
  if (muted) {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M11 5 6 9H2v6h4l5 4V5Z" />
        <path d="m15 9 5 5M20 9l-5 5" />
      </svg>
    )
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 5 6 9H2v6h4l5 4V5Z" />
      <path d="M15 9a4 4 0 0 1 0 6" />
      <path d="M18.5 5.5a8 8 0 0 1 0 13" />
    </svg>
  )
}

const DESKTOP_QUERY = '(min-width: 1024px)'
const HOVER_DELAY = 250

function MovieCard({
  movie,
  expanded: expandedProp,
  active: activeProp,
  onEnter,
  onLeave,
  overlay = false,
}) {
  const location = useLocation()
  const isDesktop = useMediaQuery(DESKTOP_QUERY)
  const [localExpanded, setLocalExpanded] = useState(false)
  const [localActive, setLocalActive] = useState(false)
  const [previewMuted, setPreviewMuted] = useState(true)
  const timerRef = useRef(null)
  const playerRef = useRef(null)
  const playerReadyRef = useRef(false)
  const managed = typeof onEnter === 'function' && typeof onLeave === 'function'
  const expanded = managed ? expandedProp : localExpanded
  const active = managed ? activeProp : localActive
  const [trailerOpen, setTrailerOpen] = useState(false)
  const previewEnabled = isDesktop && Boolean(expanded)
  const { trailer } = useMovieTrailer(movie.id, previewEnabled || trailerOpen)
  const showPreview = previewEnabled && Boolean(trailer) && !trailerOpen
  const hasMobileTrailer = movie.video !== false
  const title = movie.title || movie.original_title
  const releaseDate = movie.release_date || null
  const hasRating = movie.vote_count > 0 && movie.vote_average > 0
  const overview = movie.overview ? movie.overview.slice(0, 70) + (movie.overview.length > 70 ? '...' : '') : null
  const year = releaseDate ? releaseDate.slice(0, 4) : null
  const match = hasRating ? Math.min(95, Math.max(70, Math.round(movie.vote_average * 10))) : null
  const genres = Array.isArray(movie.genre_ids) && movie.genre_ids.length > 0 ? movie.genre_ids.slice(0, 3) : null

  useEffect(() => {
    const handleMessage = (event) => {
      if (!isYouTubePlayerReady(event, playerRef.current)) return
      playerReadyRef.current = true
      sendYouTubeCommand(playerRef.current, previewMuted ? 'mute' : 'unMute')
    }

    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [previewMuted])

  useEffect(() => {
    if (!showPreview) {
      playerReadyRef.current = false
      return
    }
    if (playerReadyRef.current) {
      sendYouTubeCommand(playerRef.current, previewMuted ? 'mute' : 'unMute')
    }
  }, [previewMuted, showPreview])

  function clearTimer() {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }

  function handleEnter() {
    if (!expanded && !active) setPreviewMuted(true)
    if (managed) {
      onEnter()
      return
    }
    clearTimer()
    setLocalActive(true)
    timerRef.current = setTimeout(() => {
      setLocalExpanded(true)
      timerRef.current = null
    }, HOVER_DELAY)
  }

  function handleLeave() {
    if (managed) {
      onLeave()
      return
    }
    clearTimer()
    setLocalActive(false)
    setLocalExpanded(false)
    setPreviewMuted(true)
  }

  function handleMuteToggle(event) {
    event.preventDefault()
    event.stopPropagation()
    const nextMuted = !previewMuted
    setPreviewMuted(nextMuted)
    if (showPreview) sendYouTubeCommand(playerRef.current, nextMuted ? 'mute' : 'unMute')
  }

  if (!isDesktop) {
    return (
      <li className="relative shrink-0 w-36 sm:w-40 lg:w-44">
        <Link
          to={moviePath(movie.id)}
          state={{ from: location.pathname }}
          className="block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
        >
          <div className="overflow-hidden rounded-lg border border-neutral-800 bg-neutral-900 shadow-sm">
            <TmdbImage
              path={movie.poster_path}
              variant="poster"
              alt={`${title} poster`}
              className="aspect-2/3 w-full object-cover"
            />
          </div>
          <h3 className="mt-2 line-clamp-2 min-h-[2.5rem] text-sm font-semibold text-neutral-100">
            {title}
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-neutral-400">
            {year ? <span>{year}</span> : <span>{releaseDate ?? '—'}</span>}
            {hasRating ? (
              <>
                <span className="font-medium text-brand-400">⭐ {movie.vote_average.toFixed(1)}</span>
                {match ? <span className="text-green-400">{match}% Match</span> : null}
              </>
            ) : (
              <span>No rating yet</span>
            )}
          </div>
          {genres && genres.length > 0 ? (
            <div className="mt-1 flex flex-wrap gap-1">
              {genres.map((gid) => (
                <span key={gid} className="rounded-full bg-neutral-800/70 px-2 py-0.5 text-[10px] text-neutral-300">
                  Genre
                </span>
              ))}
            </div>
          ) : null}
        </Link>

        {hasMobileTrailer ? (
          <button
            type="button"
            onClick={() => setTrailerOpen(true)}
            className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-neutral-700 px-2 py-1 text-xs font-medium text-neutral-200 transition-colors hover:border-neutral-500 hover:bg-neutral-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            <PlayIcon />
            Trailer
          </button>
        ) : null}

        <FavouriteButton movie={movie} className="absolute top-2 right-2 z-10 shadow-sm" />

        <TrailerModal
          movieId={movie.id}
          title={title}
          open={trailerOpen}
          onClose={() => setTrailerOpen(false)}
        />
      </li>
    )
  }

  const base = 'w-36 sm:w-40 lg:w-44'
  const wide = 'w-[360px] sm:w-[380px] lg:w-[400px]'
  const liWidth = expanded ? wide : base
  const anchorWidth = overlay ? base : liWidth

  return (
    <li
      className={`${anchorWidth} group relative shrink-0 ${overlay ? 'overflow-visible' : ''}`}
      onMouseEnter={handleEnter}
      onMouseLeave={() => {
        setPreviewMuted(true)
        handleLeave()
      }}
      onFocus={handleEnter}
      onBlur={() => {
        setPreviewMuted(true)
        handleLeave()
      }}
    >
      {overlay ? <div className="h-56 w-full rounded-lg sm:h-64 lg:h-72" aria-hidden="true" /> : null}
      <div
        className={`${overlay ? 'absolute left-0 top-0 z-20' : 'relative'} ${overlay && !expanded ? 'w-full' : ''} ${overlay && expanded ? wide : ''} h-auto rounded-lg border border-neutral-800 bg-neutral-900 shadow-sm transition-all duration-200 ease-out ${
          active || expanded ? 'z-30 -translate-y-1 scale-[1.06] border-red-500/80 shadow-xl shadow-red-900/40 shadow-black/50' : ''
        }`}
      >
        <div className="flex h-56 sm:h-64 lg:h-72">
          <Link
            to={moviePath(movie.id)}
            state={{ from: location.pathname }}
            className="block shrink-0 rounded-l-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            <div className="relative overflow-hidden rounded-l-lg">
              <TmdbImage
                path={movie.poster_path}
                variant="poster"
                alt={`${title} poster`}
                className="aspect-2/3 h-56 w-36 object-cover sm:h-64 sm:w-40 lg:h-72 lg:w-44 transition-transform duration-200 ease-out group-hover:scale-[1.02] group-hover:brightness-110"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 transition-opacity duration-200 ease-out group-hover:opacity-100" />
            </div>
          </Link>

          <div
            className={`flex flex-1 flex-col justify-between overflow-hidden rounded-r-lg bg-neutral-900 p-3 transition-opacity duration-200 ease-out ${
              expanded ? 'opacity-100 w-[200px] sm:w-[220px] lg:w-[240px]' : 'opacity-0 w-0'
            }`}
          >
            {showPreview ? (
              <div className="relative mb-2 overflow-hidden rounded-md border border-neutral-800 bg-black">
                <iframe
                  ref={playerRef}
                  src={youtubeEmbedUrl(trailer.key, {
                    autoplay: true,
                    muted: true,
                    controls: false,
                    loop: true,
                  })}
                  title={`${title} trailer preview`}
                  className="pointer-events-none aspect-video w-full"
                  tabIndex={-1}
                  aria-hidden="true"
                  allow="autoplay; encrypted-media; picture-in-picture"
                />
                <button
                  type="button"
                  onClick={handleMuteToggle}
                  aria-label={previewMuted ? 'Unmute trailer' : 'Mute trailer'}
                  aria-pressed={!previewMuted}
                  className="absolute right-2 bottom-2 inline-flex size-8 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white shadow-md backdrop-blur-sm transition hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
                >
                  <VolumeIcon muted={previewMuted} />
                </button>
              </div>
            ) : null}

            <div className="flex flex-col gap-1.5">
              <Link to={moviePath(movie.id)} state={{ from: location.pathname }} className="text-sm font-semibold text-white hover:text-brand-400 line-clamp-1">
                {title}
              </Link>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-neutral-300">
                {match ? <span className="text-green-400">{match}% Match</span> : null}
                {year ? <span>{year}</span> : null}
                {hasRating ? <span className="font-medium text-brand-400">⭐ {movie.vote_average.toFixed(1)}</span> : null}
              </div>
              {!showPreview && genres && genres.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                  {genres.map((gid) => (
                    <span key={gid} className="rounded-full border border-neutral-700 px-1.5 py-0 text-[9px] text-neutral-300">
                      Genre
                    </span>
                  ))}
                </div>
              ) : null}
              {!showPreview && overview ? <p className="line-clamp-2 text-[11px] leading-relaxed text-neutral-300">{overview}</p> : null}
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <Button as={Link} to={moviePath(movie.id)} variant="primary" size="sm" className="h-8 px-2 text-xs">
                Watch Now
              </Button>
              <FavouriteButton movie={movie} size="sm" className="relative" />
              {trailer ? (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="h-8 px-2 text-xs"
                  onClick={() => setTrailerOpen(true)}
                >
                  <PlayIcon />
                  Trailer
                </Button>
              ) : null}
              <Button as={Link} to={moviePath(movie.id)} variant="secondary" size="sm" className="h-8 px-2 text-xs">
                More Info
              </Button>
            </div>
          </div>
        </div>
        <div className="pointer-events-none absolute inset-0 rounded-lg ring-1 ring-red-500/40 opacity-0 transition-opacity duration-200 ease-out group-hover:opacity-100 group-focus-within:opacity-100" />
        <FavouriteButton movie={movie} className={`absolute top-2 right-2 z-10 shadow-sm transition-opacity duration-200 ${expanded ? 'opacity-0' : 'opacity-100'}`} />
      </div>

      <TrailerModal
        movieId={movie.id}
        title={title}
        open={trailerOpen}
        onClose={() => setTrailerOpen(false)}
      />
    </li>
  )
}

export default MovieCard
