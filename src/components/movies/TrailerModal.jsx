import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useMovieTrailer } from '../../hooks/useMovieTrailer.js'
import { youtubeEmbedUrl } from '../../services/tmdb.js'

function CloseIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}

function TrailerModal({ movieId, title, open, onClose }) {
  const { trailer, loading } = useMovieTrailer(movieId, open)
  const closeButtonRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    const focusTimer = window.setTimeout(() => closeButtonRef.current?.focus(), 0)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
      window.clearTimeout(focusTimer)
    }
  }, [open, onClose])

  if (!open) return null

  const embedUrl = trailer ? youtubeEmbedUrl(trailer.key) : null

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${title} trailer`}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="w-full max-w-4xl overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950 shadow-2xl shadow-black/80">
        <div className="flex items-center justify-between gap-4 border-b border-neutral-800 px-4 py-3">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold tracking-widest text-brand-400 uppercase">
              Official trailer
            </p>
            <h2 className="truncate text-sm font-semibold text-white sm:text-base">{title}</h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close trailer"
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-md text-neutral-300 transition-colors hover:bg-neutral-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="aspect-video w-full bg-black">
          {embedUrl ? (
            <iframe
              key={trailer.key}
              src={embedUrl}
              title={`${title} trailer`}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-6 text-center">
              {loading ? (
                <p className="text-sm text-neutral-400">Loading trailer…</p>
              ) : (
                <>
                  <p className="text-sm font-medium text-neutral-200">No trailer available</p>
                  <p className="max-w-sm text-xs leading-relaxed text-neutral-500">
                    TMDB does not have an official trailer for this title right now. You can still
                    read more about the movie on the details page.
                  </p>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}

export default TrailerModal
