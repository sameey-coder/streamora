import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useExclusiveTrailer } from '../../hooks/useExclusiveTrailer.js'
import { useMediaQuery } from '../../hooks/useMediaQuery.js'
import { useMovieTrailer } from '../../hooks/useMovieTrailer.js'
import { moviePath, PATHS } from '../../routes/paths.js'
import { isYouTubePlayerReady, sendYouTubeCommand, youtubeEmbedUrl } from '../../services/tmdb.js'
import Button from '../ui/Button.jsx'
import TmdbImage from './TmdbImage.jsx'
import TrailerModal from './TrailerModal.jsx'
import VolumeButton from './VolumeButton.jsx'

const DESKTOP_QUERY = '(min-width: 1024px)'
const TOUCH_QUERY = '(pointer: coarse)'

function HeroBanner({ movie, eyebrow }) {
  const isDesktop = useMediaQuery(DESKTOP_QUERY)
  const isTouchDevice = useMediaQuery(TOUCH_QUERY)
  const [hovered, setHovered] = useState(false)
  const [isVisible, setIsVisible] = useState(true)
  const [muted, setMuted] = useState(true)
  const [trailerOpen, setTrailerOpen] = useState(false)
  const [failedTrailerKey, setFailedTrailerKey] = useState(null)
  const playerRef = useRef(null)
  const sectionRef = useRef(null)
  const playerReadyRef = useRef(false)

  const autoPreview = !isDesktop || isTouchDevice
  const previewActive = autoPreview ? isVisible : hovered
  const { trailer } = useMovieTrailer(movie?.id, previewActive || trailerOpen)
  const playerFailed = failedTrailerKey !== null && failedTrailerKey === trailer?.key
  const previewRequested = previewActive && Boolean(trailer) && !trailerOpen && !playerFailed
  const canPlayTrailer = useExclusiveTrailer(`hero:${movie?.id}`, previewRequested)
  const showTrailer = previewRequested && canPlayTrailer

  useEffect(() => {
    if (!autoPreview) return undefined

    const node = sectionRef.current
    if (!node || typeof IntersectionObserver === 'undefined') return undefined

    const observer = new IntersectionObserver(
      ([entry]) => {
        const nextVisible = entry.isIntersecting && entry.intersectionRatio >= 0.35
        setIsVisible(nextVisible)
        if (!nextVisible) {
          setMuted(true)
          setFailedTrailerKey(null)
        }
      },
      { threshold: [0, 0.35, 0.6] },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [autoPreview])

  useEffect(() => {
    const handleMessage = (event) => {
      if (event.source !== playerRef.current?.contentWindow) return

      let data = event.data
      if (typeof data === 'string') {
        try {
          data = JSON.parse(data)
        } catch {
          return
        }
      }
      if (!data || typeof data !== 'object') return

      if (data.event === 'onError' || data?.info?.playerError !== undefined) {
        setFailedTrailerKey(trailer?.key ?? '__unknown__')
        return
      }

      if (isYouTubePlayerReady(event, playerRef.current)) {
        playerReadyRef.current = true
        sendYouTubeCommand(playerRef.current, muted ? 'mute' : 'unMute')
      }
    }

    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [muted, trailer?.key])

  useEffect(() => {
    if (!showTrailer) {
      playerReadyRef.current = false
      return
    }
    if (playerReadyRef.current) {
      sendYouTubeCommand(playerRef.current, muted ? 'mute' : 'unMute')
    }
  }, [muted, showTrailer])

  if (!movie) return null

  const title = movie.title || movie.original_title
  const year = movie.release_date ? movie.release_date.slice(0, 4) : null
  const hasRating = movie.vote_count > 0 && movie.vote_average > 0
  const label = typeof eyebrow === 'string' && eyebrow.trim().length > 0 ? eyebrow.trim() : 'Featured this week'
  const detailsPath = moviePath(movie.id)

  function handleMuteToggle(event) {
    event.preventDefault()
    event.stopPropagation()
    const nextMuted = !muted
    setMuted(nextMuted)
    if (showTrailer) sendYouTubeCommand(playerRef.current, nextMuted ? 'mute' : 'unMute')
  }

  return (
    <section
      ref={sectionRef}
      className="relative isolate overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900"
      onMouseEnter={() => {
        if (!autoPreview) setHovered(true)
      }}
      onMouseLeave={() => {
        if (autoPreview) return
        setHovered(false)
        setMuted(true)
      }}
    >
      <TmdbImage
        path={movie.backdrop_path}
        variant="backdrop"
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
      />

      {showTrailer ? (
        <div className="absolute inset-0 overflow-hidden bg-black" aria-hidden="true">
          <iframe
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
            allow="autoplay; encrypted-media; picture-in-picture"
          />
        </div>
      ) : null}

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-neutral-950/95 via-neutral-950/25 to-transparent"
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-neutral-950/70 via-neutral-950/15 to-transparent"
      />

      <Link
        to={detailsPath}
        aria-label={`Open ${title} details`}
        className="absolute inset-0 z-[1] focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-brand-500"
      />

      <div className="pointer-events-none relative z-10 flex min-h-[24rem] flex-col justify-end p-5 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] sm:min-h-[30rem] sm:p-8 md:min-h-[34rem] md:p-10 lg:min-h-[42rem] lg:p-14">
        <p className="text-[10px] font-semibold tracking-widest text-brand-400 uppercase sm:text-xs">
          {label}
        </p>

        <h1 className="mt-2 max-w-3xl text-2xl font-bold tracking-tight text-white sm:mt-3 sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl">
          <Link to={detailsPath} className="pointer-events-auto hover:underline decoration-white/30 underline-offset-4">
            {title}
          </Link>
        </h1>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-neutral-200 sm:mt-4 sm:text-sm">
          {year ? <span>{year}</span> : null}
          {hasRating ? (
            <span className="rounded-md bg-brand-600 px-1.5 py-0.5 text-[10px] font-semibold text-white sm:text-xs">
              {Math.round(movie.vote_average * 10)}%
            </span>
          ) : null}
          {movie.popularity ? (
            <span className="text-neutral-300">
              Popularity {Math.round(movie.popularity)}
            </span>
          ) : null}
        </div>

        {movie.overview ? (
          <p className="mt-4 line-clamp-2 max-w-lg leading-relaxed text-neutral-100 sm:line-clamp-3">
            {movie.overview}
          </p>
        ) : null}

        <div className="mt-5 flex flex-wrap items-center gap-2 sm:mt-6 sm:gap-3">
          <Button as={Link} to={PATHS.browse} variant="primary" size="md" className="pointer-events-auto sm:text-base">
            Browse movies
          </Button>

          <Button as={Link} to={detailsPath} variant="secondary" size="md" className="pointer-events-auto sm:text-base">
            More info
          </Button>

          {trailer && !showTrailer ? (
            <Button
              type="button"
              variant="secondary"
              size="md"
              className="pointer-events-auto sm:text-base"
              onClick={(event) => {
                event.preventDefault()
                event.stopPropagation()
                setMuted(true)
                setTrailerOpen(true)
              }}
            >
              {isDesktop ? 'Watch trailer' : 'Open trailer'}
            </Button>
          ) : null}
        </div>
      </div>

      {showTrailer ? (
        <VolumeButton
          muted={muted}
          onToggle={handleMuteToggle}
          className="pointer-events-auto absolute right-4 bottom-4 z-20 size-10 sm:right-6 sm:bottom-6"
        />
      ) : null}

      <TrailerModal
        movieId={movie.id}
        title={title}
        open={trailerOpen}
        onClose={() => setTrailerOpen(false)}
      />
    </section>
  )
}

export default HeroBanner
