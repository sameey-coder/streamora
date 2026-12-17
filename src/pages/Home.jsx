import { useEffect, useMemo, useRef, useState } from 'react'
import Container from '../components/common/Container.jsx'
import HeroBanner from '../components/movies/HeroBanner.jsx'
import MovieRow from '../components/movies/MovieRow.jsx'
import { useTmdbMovies } from '../hooks/useTmdbMovies.js'
import { useContent } from '../hooks/useContent.js'

const LAST_HERO_KEY = 'streamora:last-hero-id'

function isEligibleHero(movie) {
  if (!movie || !movie.id) return false
  if (!movie.backdrop_path) return false
  if (movie.adult) return false
  if (!movie.title && !movie.original_title) return false

  if (movie.release_date) {
    const releaseTime = new Date(`${movie.release_date}T00:00:00`).getTime()
    if (!Number.isNaN(releaseTime) && releaseTime > Date.now()) return false
  }

  return true
}

function readLastHeroId() {
  if (typeof window === 'undefined') return null
  try {
    const value = Number(window.sessionStorage.getItem(LAST_HERO_KEY))
    return Number.isFinite(value) && value > 0 ? value : null
  } catch {
    return null
  }
}

function rememberHeroId(id) {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.setItem(LAST_HERO_KEY, String(id))
  } catch {
    // ignore storage failures
  }
}

function pickDynamicHero(movies) {
  const unique = new Map()

  for (const movie of movies) {
    if (isEligibleHero(movie) && !unique.has(movie.id)) {
      unique.set(movie.id, movie)
    }
  }

  const candidates = [...unique.values()]
  if (candidates.length === 0) return null

  const lastId = readLastHeroId()
  const withoutLast = candidates.filter((movie) => movie.id !== lastId)
  const pool = withoutLast.length > 0 ? withoutLast : candidates
  const chosen = pool[Math.floor(Math.random() * pool.length)]

  rememberHeroId(chosen.id)
  return chosen
}

function HeroSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="min-h-[26rem] animate-pulse rounded-2xl border border-neutral-800 bg-neutral-900 sm:min-h-[34rem] lg:min-h-[42rem]"
    />
  )
}

function Home() {
  const popular = useTmdbMovies('movie/popular', { page: 1 })
  const trending = useTmdbMovies('trending/movie/week', { page: 1 })
  const topRated = useTmdbMovies('movie/top_rated', { page: 1 })
  const { heroMovie, featured, promo } = useContent()

  const [dynamicHero, setDynamicHero] = useState(null)
  const pickedRef = useRef(false)

  const allSettled = !popular.loading && !trending.loading && !topRated.loading
  const hasCuratedHero = featured.length > 0

  const candidateMovies = useMemo(
    () => [...(popular.movies ?? []), ...(trending.movies ?? []), ...(topRated.movies ?? [])],
    [popular.movies, trending.movies, topRated.movies],
  )

  useEffect(() => {
    if (hasCuratedHero || !allSettled || pickedRef.current) return

    pickedRef.current = true
    setDynamicHero(pickDynamicHero(candidateMovies))
  }, [allSettled, candidateMovies, hasCuratedHero])

  const featuredMovie = heroMovie ?? dynamicHero
  const eyebrow = promo.enabled && promo.text.trim().length > 0 ? promo.text.trim() : undefined

  return (
    <Container size="wide" className="py-6 sm:py-8">
      {featuredMovie ? (
        <HeroBanner key={featuredMovie.id} movie={featuredMovie} eyebrow={eyebrow} />
      ) : popular.error ? (
        <p className="rounded-lg border border-red-900 bg-red-950/40 px-4 py-3 text-sm text-red-300">
          Could not reach TMDB: {popular.error.message}
        </p>
      ) : (
        <HeroSkeleton />
      )}

      <MovieRow title="Popular Movies" {...popular} />
      <MovieRow title="Trending Movies" {...trending} />
      <MovieRow title="Top Rated Movies" {...topRated} />
    </Container>
  )
}

export default Home
