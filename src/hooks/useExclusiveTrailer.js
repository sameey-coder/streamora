import { useEffect, useSyncExternalStore } from 'react'

let activeOwner = null
const listeners = new Set()

function notify() {
  for (const listener of listeners) listener()
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getSnapshot() {
  return activeOwner
}

export function useExclusiveTrailer(ownerId, active) {
  const currentOwner = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)

  useEffect(() => {
    if (!active || !ownerId) return undefined

    if (activeOwner !== ownerId) {
      activeOwner = ownerId
      notify()
    }

    return () => {
      if (activeOwner === ownerId) {
        activeOwner = null
        notify()
      }
    }
  }, [active, ownerId])

  return Boolean(active && ownerId && currentOwner === ownerId)
}
