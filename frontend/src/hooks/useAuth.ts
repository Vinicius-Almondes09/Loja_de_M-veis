/**
 * hooks/useAuth.ts
 *
 * Hook centralizado de autenticação.
 * - Gerencia estado do usuário em memória (não em localStorage por segurança)
 * - Realiza derivação PBKDF2 antes de chamar a API
 * - Controla bloqueio por tentativas excessivas
 * - Renova token próximo ao vencimento
 */

import { useState, useCallback, useRef } from 'react'
import { User, UserProfile, LoginPayload, AuthState } from '@/types/auth'
import {
  deriveClientKey,
  buildClientSalt,
  generateCSRFToken,
  sanitizeInput,
  validateUsername,
} from '@/utils/crypto'

// ─── Constants ───────────────────────────────────────────────────────────────

const MAX_ATTEMPTS    = 5
const LOCKOUT_SECONDS = 30
const API_BASE = '/api'

// ─── Hook ────────────────────────────────────────────────────────────────────

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user:      null,
    isLoading: false,
    isLoggedIn: false,
    error:     null,
  })

  const attemptsRef  = useRef(0)
  const lockedUntil  = useRef<number | null>(null)
  const csrfToken    = useRef(generateCSRFToken())

  // ── Computed ──────────────────────────────────────────────────────────────

  const isLocked = (): boolean => {
    if (!lockedUntil.current) return false
    if (Date.now() < lockedUntil.current) return true
    // Lock expired — reset
    lockedUntil.current = null
    attemptsRef.current = 0
    return false
  }

  const lockSecondsRemaining = (): number => {
    if (!lockedUntil.current) return 0
    return Math.max(0, Math.ceil((lockedUntil.current - Date.now()) / 1000))
  }

  // ── Login ────────────────────────────────────────────────────────────────

  const login = useCallback(async (
    rawUsername: string,
    rawPassword: string,
    profile: UserProfile
  ): Promise<boolean> => {

    // Guard: account locked
    if (isLocked()) {
      setState(s => ({ ...s, error: `Conta bloqueada. Aguarde ${lockSecondsRemaining()}s.` }))
      return false
    }

    // Sanitize
    const username = sanitizeInput(rawUsername)
    if (!validateUsername(username)) {
      setState(s => ({ ...s, error: 'Usuário inválido. Use apenas letras, números e . _ @ -' }))
      return false
    }
    if (rawPassword.length < 6) {
      setState(s => ({ ...s, error: 'Senha deve ter ao menos 6 caracteres.' }))
      return false
    }

    setState(s => ({ ...s, isLoading: true, error: null }))

    try {
      // 1. Derive key client-side (PBKDF2-SHA256, 310k iterations)
      const salt       = buildClientSalt(username, profile)
      const derivedKey = await deriveClientKey(rawPassword, salt)

      // 2. Rotate CSRF token per request
      csrfToken.current = generateCSRFToken()

      const payload: LoginPayload = {
        username,
        profile,
        derivedKey,
        csrfToken: csrfToken.current,
      }

      // 3. Call backend
      const response = await fetch(`${API_BASE}/auth/login`, {
        method:  'POST',
        headers: {
          'Content-Type':  'application/json',
          'X-CSRF-Token':  csrfToken.current,
          'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'same-origin',
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data?.message ?? 'Credenciais inválidas.')
      }

      const data = await response.json()
      const user: User = data.user

      // 4. Success — store in memory only
      attemptsRef.current = 0
      setState({ user, isLoading: false, isLoggedIn: true, error: null })
      return true

    } catch (err: unknown) {
      attemptsRef.current += 1

      if (attemptsRef.current >= MAX_ATTEMPTS) {
        lockedUntil.current = Date.now() + LOCKOUT_SECONDS * 1000
        setState(s => ({
          ...s,
          isLoading: false,
          error: `Muitas tentativas. Conta bloqueada por ${LOCKOUT_SECONDS}s.`,
        }))
      } else {
        const remaining = MAX_ATTEMPTS - attemptsRef.current
        setState(s => ({
          ...s,
          isLoading: false,
          error: `${err instanceof Error ? err.message : 'Erro ao autenticar.'} (${remaining} tentativa${remaining > 1 ? 's' : ''} restante${remaining > 1 ? 's' : ''})`,
        }))
      }
      return false
    }
  }, [])

  // ── Logout ────────────────────────────────────────────────────────────────

  const logout = useCallback(async () => {
    try {
      await fetch(`${API_BASE}/auth/logout`, {
        method:  'POST',
        headers: { 'X-CSRF-Token': csrfToken.current },
        credentials: 'same-origin',
      })
    } catch {
      // silent
    } finally {
      csrfToken.current = generateCSRFToken()
      setState({ user: null, isLoading: false, isLoggedIn: false, error: null })
    }
  }, [])

  // ── Clear error ───────────────────────────────────────────────────────────

  const clearError = useCallback(() => {
    setState(s => ({ ...s, error: null }))
  }, [])

  return {
    ...state,
    login,
    logout,
    clearError,
    isLocked,
    lockSecondsRemaining,
  }
}