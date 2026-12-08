import { useSyncExternalStore } from 'react'
import type { PluginContext, PluginStorage } from '@hermes/plugin-sdk'

const GLOBAL_KEY = 'motion.global'
const DISABLED_AGENTS_KEY = 'motion.disabledAgents'

interface MotionSnapshot {
  globalAnimated: boolean
  disabledAgents: ReadonlySet<string>
}

let storage: PluginStorage | undefined
let snapshot: MotionSnapshot = { globalAnimated: true, disabledAgents: new Set() }
const listeners = new Set<() => void>()

export function normalizeAgentKey(name: string): string {
  const key = name.trim().toLowerCase()
  return key === 'hermes' ? 'default' : key
}

function emit(next: MotionSnapshot) {
  snapshot = next
  for (const listener of listeners) listener()
}

export function initMotionPrefs(ctx: PluginContext) {
  storage = ctx.storage
  const globalAnimated = storage?.get<boolean>(GLOBAL_KEY, true) !== false
  const rawList = storage?.get<unknown>(DISABLED_AGENTS_KEY, [])
  const disabled = new Set(
    Array.isArray(rawList)
      ? rawList.filter((v): v is string => typeof v === 'string' && Boolean(v.trim())).map(normalizeAgentKey)
      : []
  )
  emit({ globalAnimated, disabledAgents: disabled })
  ctx.onDispose(() => {
    storage = undefined
    emit({ globalAnimated: true, disabledAgents: new Set() })
  })
}

export function setGlobalAnimated(enabled: boolean) {
  storage?.set(GLOBAL_KEY, enabled)
  emit({ ...snapshot, globalAnimated: enabled })
}

export function setAgentAnimated(name: string, enabled: boolean) {
  const key = normalizeAgentKey(name)
  if (!key) return
  const next = new Set(snapshot.disabledAgents)
  if (enabled) next.delete(key)
  else next.add(key)
  storage?.set(DISABLED_AGENTS_KEY, [...next])
  emit({ ...snapshot, disabledAgents: next })
}

export function isAgentPreferenceEnabled(name: string): boolean {
  const key = normalizeAgentKey(name)
  return !key || !snapshot.disabledAgents.has(key)
}

export function isBotlingAnimated(name: string): boolean {
  return snapshot.globalAnimated && isAgentPreferenceEnabled(name)
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getSnapshot() {
  return snapshot
}

export function useMotionPrefs() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  return {
    globalAnimated: state.globalAnimated,
    isAgentPreferenceEnabled: (name: string) => {
      const key = normalizeAgentKey(name)
      return !key || !state.disabledAgents.has(key)
    },
    isBotlingAnimated: (name: string) => {
      const key = normalizeAgentKey(name)
      return state.globalAnimated && (!key || !state.disabledAgents.has(key))
    },
    setGlobalAnimated,
    setAgentAnimated
  }
}
