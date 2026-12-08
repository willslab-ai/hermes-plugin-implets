declare module '@hermes/plugin-sdk' {
  import type { ReactNode } from 'react'
  export interface Owner {
    connectionId?: string | null
    profile: string
  }
  export interface AgentIdentityInfo {
    owner: Owner
    name: string
    shape: string | null
    color: string | null
    hasPhoto: boolean
  }
  export interface AgentAvatarRenderProps {
    shape: string
    name: string
    color: string | null
    animated: boolean
    mood?: 'idle' | 'work' | 'think' | 'happy' | 'alert'
    size: number
    className?: string
  }
  export interface AgentAvatarPickerProps {
    shape: string
    name: string
    color: string | null
    hasPhoto: boolean
    onSelect(shape: string): void
  }
  export interface PluginStorage {
    get<T>(key: string, fallback: T): T
    set(key: string, value: unknown): void
    remove(key: string): void
  }
  export interface PluginContext {
    storage?: PluginStorage
    register(entry: { area: string; id: string; render?: () => ReactNode; data?: unknown }): () => void
    onDispose(fn: () => void): void
  }
  export interface HermesPlugin {
    id: string
    name?: string
    register(ctx: PluginContext): void
  }
  export const AGENT_IDENTITY_AREA: string, AGENT_AVATAR_PROVIDER_AREA: string, AGENT_AVATAR_PICKER_AREA: string
  export const APPEARANCE_AREAS: { readonly extra: string } | undefined
  export const Switch:
    | ((props: {
        'aria-label'?: string
        checked?: boolean
        disabled?: boolean
        id?: string
        onCheckedChange?: (checked: boolean) => void
        size?: 'default' | 'xs'
      }) => ReactNode)
    | undefined
  export const ToggleRow:
    | ((props: {
        checked: boolean
        description?: ReactNode
        disabled?: boolean
        label: ReactNode
        onChange: (checked: boolean) => void
      }) => ReactNode)
    | undefined
  export function useAgentIdentity(): AgentIdentityInfo | null
  interface Result {
    metadataSaved: boolean
    assetSynced: boolean
    error?: string
  }
  export function persistPortalAgentAppearance(
    owner: Owner,
    patch: { shape: string; image: null; portraitPng?: string | null; onlyIfUncustomized?: boolean }
  ): Promise<Result>
  export function syncAgentPortraitAsset(owner: Owner, shape: string, portraitPng: string): Promise<Result>
  export const defaultAvatarIndexFor: ((profile: string) => number) | undefined
  export const formatOrbShape: ((index: number, inverted?: boolean) => string) | undefined
  export const host: {
    request?<T>(method: string, params?: Record<string, unknown>): Promise<T>
    requestProfile<T>(
      route: string | { connectionId: string; profile: string; targetProfile: string; mode: 'local' | 'remote' },
      method: string,
      params: Record<string, unknown>
    ): Promise<T>
    state?: { connectionId?: { get?: () => string | null } }
  }
}
declare module '*.css' {
  const css: string
  export default css
}
