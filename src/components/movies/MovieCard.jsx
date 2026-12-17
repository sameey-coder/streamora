import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation } from 'react-router-dom'
import { useExclusiveTrailer } from '../../hooks/useExclusiveTrailer.js'
import { useMediaQuery } from '../../hooks/useMediaQuery.js'
import { useMovieTrailer } from '../../hooks/useMovieTrailer.js'
import { moviePath } from '../../routes/paths.js'
import { isYouTubePlayerReady, sendYouTubeCommand, youtubeEmbedUrl } from '../../services/tmdb.js'
import Button from '../ui/Button.jsx'
import FavouriteButton from './FavouriteButton.jsx'
import TmdbImage from './TmdbImage.jsx'
import VolumeButton from './VolumeButton.jsx'

function CloseIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}

function CinematicPreview({
  movie,
  trailer,
  muted,
  onMuteToggle,
  playerRef,
  fromPath,
  className = '',
}) {
  const title = movie.title || movie.original_title
  const detailsPath = moviePath(movie.id)
  const year = movie.release_date ? movie.release_date.slice(0, 4) : null
  const hasRating = movie.vote_count > 0 && movie.vote_average > 0
  const overview = movie.overview || 'No overview available for this movie yet.'
  const imagePath = movie.backdrop_path || movie.poster_path

  return (
    <div className={`relative isolate overflow-hidden bg-neutral-950 ${className}`}>
      {trailer ? (
        <iframe
          key={trailer.key}
          ref={playerRef}
          src={youtubeEmbedUrl(trailer.key, {
            autoplay: true,
            muted: true,
            controls: false,
            loop: true,
          })}
          title={`${title} trailer preview`}
          className="pointer-events-none absolute top-1/2 left-1/2 h-[56.25vw] min-h-full w-[177.78vh] min-w-full -translate-x-1/2 -translate-y-1/2"
          tabIndex={-1}
          aria-hidden="true"
          allow="autoplay; encrypted-media; picture-in-picture"
        />
      ) : (
        <TmdbImage
          path={imagePath}
          variant={movie.backdrop_path ? 'backdrop' : 'poster'}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}

      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/55 to-transparent" />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-neutral-950/70 via-neutral-950/10 to-transparent" />

      <div className="absolute top-3 right-3 z-20">
        <VolumeButton
          muted={muted}
          onToggle={onMuteToggle}
          className="size-8 shadow-md sm:size-9"
          iconClassName="size-3.5 sm:size-4"
          title={`${title} trailer`}
        />
      </div>

      <div className="absolute inset-x-0 bottom-0 z-10 p-3 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] sm:p-5">
        <h3 className="line-clamp-2 text-base font-bold tracking-tight text-white sm:text-xl lg:text-2xl">
          <Link
            to={detailsPath}
            state={{ from: fromPath }}
            className="hover:underline decoration-white/40 underline-offset-4"
          >
            {title}
          </Link>
        </h3>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-neutral-200 sm:text-xs">
          {hasRating ? (
            <>
              <span className="font-medium text-brand-400">⭐ {movie.vote_average.toFixed(1)}</span>
              <span className="text-green-400">{Math.round(movie.vote_average * 10)}% Match</span>
            </>
          ) : (
            <span className="text-neutral-400">No rating yet</span>
          )}
          {year ? <span>{year}</span> : null}
        </div>

        <p className="mt-2 line-clamp-2 max-w-2xl text-[11px] leading-relaxed text-neutral-200 sm:text-sm">
          {overview}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button
            as={Link}
            to={detailsPath}
            state={{ from: fromPath }}
            variant="primary"
            size="sm"
            className="h-8 px-3 text-xs sm:h-9 sm:px-4"
          >
            Watch Now
          </Button>
          <Button
            as={Link}
            to={detailsPath}
            state={{ from: fromPath }}
            variant="secondary"
            size="sm"
            className="h-8 px-3 text-xs sm:h-9 sm:px-4"
          >
            More Info
          </Button>
          <FavouriteButton movie={movie} size="sm" />
        </div>
      </div>
    </div>
  )
}

function CollapsedPoster({ movie, onOpen, fromPath, interactive }) {
  const title = movie.title || movie.original_title
  const detailsPath = moviePath(movie.id)
  const year = movie.release_date ? movie.release_date.slice(0, 4) : null
  const hasRating = movie.vote_count > 0 && movie.vote_average > 0

  return (
    <div className="relative isolate h-full w-full overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900">
      {interactive ? (
        <Link
          to={detailsPath}
          state={{ from: fromPath }}
          aria-label={`Open ${title} details`}
          className="absolute inset-0 z-10 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-brand-500"
        />
      ) : (
        <button
          type="button"
          onClick={onOpen}
          aria-label={`Open ${title} preview`}
          className="absolute inset-0 z-10 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-brand-500"
        />
      )}

      <TmdbImage
        path={movie.poster_path}
        variant="poster"
        alt={`${title} poster`}
        className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
      />

      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-neutral-950/95 via-neutral-950/20 to-transparent" />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3">
        <h3 className="line-clamp-2 text-sm font-semibold text-white">{title}</h3>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-neutral-300">
          {hasRating ? <span className="font-medium text-brand-400">⭐ {movie.vote_average.toFixed(1)}</span> : null}
          {year ? <span>{year}</span> : null}
        </div>
      </div>

      <FavouriteButton movie={movie} size="sm" className="absolute top-2 right-2 z-20 shadow-md" />
    </div>
  )
}

function MobilePreview({ movie, children, onClose }) {
  const closeButtonRef = useRef(null)
  const title = movie.title || movie.original_title

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    const focusTimer = window.setTimeout(() => closeButtonRef.current?.focus(), 0)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
      window.clearTimeout(focusTimer)
    }
  }, [onClose])

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${title} preview`}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="w-full max-w-4xl overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950 shadow-2xl shadow-black/80">
        <div className="relative h-[min(78vh,34rem)] min-h-[24rem] w-full">
          {children}
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="absolute top-3 left-3 z-30 inline-flex size-9 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white shadow-lg backdrop-blur-sm transition hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            <CloseIcon />
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

const DESKTOP_QUERY = '(min-width: 1024px)'
const HOVER_DELAY = 500
const base = 'w-36 sm:w-40 lg:w-44'
const wide = 'w-[320px] sm:w-[400px] lg:w-[460px]'
const panelHeight = 'h-56 sm:h-64 lg:h-72'

function expandedWidth() {
  if (window.innerWidth < 640) return 320
  if (window.innerWidth < 1024) return 400
  return 460
}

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
  const [mobileOpen, setMobileOpen] = useState(false)
  const [previewMuted, setPreviewMuted] = useState(true)
  const [alignRight, setAlignRight] = useState(false)
  const timerRef = useRef(null)
  const playerRef = useRef(null)
  const playerReadyRef = useRef(false)
  const cardRef = useRef(null)
  const managed = typeof onEnter === 'function' && typeof onLeave === 'function'
  const expanded = managed ? expandedProp : localExpanded
  const active = managed ? activeProp : localActive
  const previewRequested = isDesktop && expanded && !mobileOpen
  const { trailer } = useMovieTrailer(movie.id, previewRequested || mobileOpen)
  const canPlayTrailer = useExclusiveTrailer(`card:${movie.id}`, previewRequested || mobileOpen)
  const showTrailer = (previewRequested || mobileOpen) && canPlayTrailer && Boolean(trailer)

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
    if (!showTrailer) {
      playerReadyRef.current = false
      return
    }
    if (playerReadyRef.current) {
      sendYouTubeCommand(playerRef.current, previewMuted ? 'mute' : 'unMute')
    }
  }, [previewMuted, showTrailer])

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current)
  }, [])

  const closeMobilePreview = useCallback(() => {
    setPreviewMuted(true)
    setMobileOpen(false)
  }, [])

  function clearTimer() {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }

  function updateAlignment() {
    if (!overlay || !cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    setAlignRight(rect.right + expandedWidth() > window.innerWidth - 24)
  }

  function handleEnter() {
    updateAlignment()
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
    setPreviewMuted(true)
    if (managed) {
      onLeave()
      return
    }
    clearTimer()
    setLocalActive(false)
    setLocalExpanded(false)
  }

  function handleMuteToggle(event) {
    event.preventDefault()
    event.stopPropagation()
    const nextMuted = !previewMuted
    setPreviewMuted(nextMuted)
    if (showTrailer) sendYouTubeCommand(playerRef.current, nextMuted ? 'mute' : 'unMute')
  }

  function openMobilePreview() {
    setPreviewMuted(true)
    playerReadyRef.current = false
    setMobileOpen(true)
  }

  const preview = (
    <CinematicPreview
      movie={movie}
      trailer={showTrailer ? trailer : null}
      muted={previewMuted}
      onMuteToggle={handleMuteToggle}
      playerRef={playerRef}
      fromPath={location.pathname}
      className={mobileOpen ? 'h-full w-full' : 'h-full w-full rounded-xl'}
    />
  )

  if (!isDesktop) {
    return (
      <li className={`relative shrink-0 ${base}`}>
        <CollapsedPoster
          movie={movie}
          onOpen={openMobilePreview}
          fromPath={location.pathname}
          interactive={false}
        />

        {mobileOpen ? (
          <MobilePreview movie={movie} onClose={closeMobilePreview}>
            {preview}
          </MobilePreview>
        ) : null}
      </li>
    )
  }

  const panelPosition = overlay
    ? `absolute top-0 z-40 ${alignRight ? 'right-0' : 'left-0'}`
    : 'relative z-30'
  const panelWidth = expanded ? wide : base

  return (
    <li
      ref={cardRef}
      className={`group relative shrink-0 self-stretch ${overlay ? base : panelWidth} transition-[width] duration-300 ease-out`}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onFocus={handleEnter}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) handleLeave()
      }}
    >
      {overlay ? <div className={`${panelHeight} w-full`} aria-hidden="true" /> : null}

      <div
        className={`${panelPosition} ${panelWidth} ${panelHeight} overflow-hidden rounded-xl border bg-neutral-900 shadow-sm transition-all duration-300 ease-out ${
          expanded
            ? '-translate-y-1 scale-[1.02] border-brand-500/70 shadow-2xl shadow-black/70'
            : active
              ? 'border-neutral-700 shadow-lg shadow-black/40'
              : 'border-neutral-800'
        }`}
      >
        {expanded ? preview : (
          <CollapsedPoster
            movie={movie}
            onOpen={openMobilePreview}
            fromPath={location.pathname}
            interactive
          />
        )}
      </div>
    </li>
  )
}

export default MovieCard
