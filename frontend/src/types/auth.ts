// ─── Auth Types ─────────────────────────────────────────────────────────────

export type UserProfile = 'ADM' | 'Funcionário' | 'Vendedor'

export interface User {
  id:       string
  username: string
  profile:  UserProfile
  name:     string
  avatar?:  string
  token:    string         // JWT retornado pelo backend
  issuedAt: number         // timestamp ms
  expiresAt: number        // timestamp ms
}

export interface AuthState {
  user:         User | null
  isLoading:    boolean
  isLoggedIn:   boolean
  error:        string | null
}

export interface LoginPayload {
  username:   string
  profile:    UserProfile
  derivedKey: string       // PBKDF2 hash — nunca a senha raw
  csrfToken:  string
}

export interface LoginResponse {
  success:  boolean
  user?:    User
  message?: string
}

// ─── Permission map ──────────────────────────────────────────────────────────

export const PROFILE_PERMISSIONS: Record<UserProfile, string[]> = {
  ADM: [
    'dashboard.view',
    'products.create', 'products.edit', 'products.delete',
    'sales.view', 'sales.create', 'sales.void',
    'reports.view', 'reports.export',
    'users.view', 'users.create', 'users.edit', 'users.delete',
    'settings.view', 'settings.edit',
    'nfe.emit',
  ],
  Funcionário: [
    'dashboard.view',
    'products.create', 'products.edit',
    'sales.view', 'sales.create',
    'reports.view',
    'nfe.emit',
  ],
  Vendedor: [
    'dashboard.view',
    'products.view',
    'sales.view', 'sales.create',
  ],
}

export function hasPermission(user: User | null, permission: string): boolean {
  if (!user) return false
  return PROFILE_PERMISSIONS[user.profile]?.includes(permission) ?? false
}