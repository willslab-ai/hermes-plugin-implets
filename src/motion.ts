import { useSyncExternalStore } from 'react'
import type { Owner, PluginContext, PluginStorage } from '@hermes/plugin-sdk'

const GLOBAL_KEY = 'motion.global'
const DISABLED_AGENTS_KEY = 'motion.disabledAgents'
const REMEMBERED_BOTLING_PREFIX = 'remembered.botling.'
const REMEMBERED_ORB_PREFIX = 'remembered.orb.'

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

function ownerStorageKey(owner: Owner): string {
  return `${owner.connectionId?.trim() || 'local'}::${normalizeAgentKey(owner.profile)}`
}

export function getRememberedBotling(owner: Owner): string | null {
  const value = storage?.get<unknown>(REMEMBERED_BOTLING_PREFIX + ownerStorageKey(owner), null)
  return typeof value === 'string' && value.trim() ? value.trim() : null
}

export function setRememberedBotling(owner: Owner, dna: string) {
  if (dna.trim()) storage?.set(REMEMBERED_BOTLING_PREFIX + ownerStorageKey(owner), dna.trim())
}

export function getRememberedOrb(owner: Owner): string | null {
  const value = storage?.get<unknown>(REMEMBERED_ORB_PREFIX + ownerStorageKey(owner), null)
  return typeof value === 'string' && value.trim().toLowerCase().startsWith('orb:') ? value.trim() : null
}

export function setRememberedOrb(owner: Owner, orbShape: string) {
  if (orbShape.trim().toLowerCase().startsWith('orb:')) {
    storage?.set(REMEMBERED_ORB_PREFIX + ownerStorageKey(owner), orbShape.trim())
  }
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
