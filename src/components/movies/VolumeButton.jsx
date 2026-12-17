function VolumeIcon({ muted, className = 'size-4' }) {
  if (muted) {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M11 5 6 9H2v6h4l5 4V5Z" />
        <path d="m15 9 5 5M20 9l-5 5" />
      </svg>
    )
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 5 6 9H2v6h4l5 4V5Z" />
      <path d="M15 9a4 4 0 0 1 0 6" />
      <path d="M18.5 5.5a8 8 0 0 1 0 13" />
    </svg>
  )
}

function VolumeButton({ muted, onToggle, className = 'size-9', iconClassName = 'size-4', title = 'trailer' }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={muted ? `Unmute ${title}` : `Mute ${title}`}
      aria-pressed={!muted}
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white shadow-lg backdrop-blur-sm transition hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${className}`}
    >
      <VolumeIcon muted={muted} className={iconClassName} />
    </button>
  )
}

export default VolumeButton
