/*/**
 * utils/crypto.ts
 */

// ─── PBKDF2 ──────────────────────────────────────────────────────────────────

export async function deriveClientKey(
  password: string,
  salt: string
): Promise<string> {
  const enc = new TextEncoder()
  const keyMaterial = await crypto.subtle.importKey(
    'raw', enc.encode(password), { name: 'PBKDF2' }, false, ['deriveBits']
  )
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: enc.encode(salt), iterations: 310_000, hash: 'SHA-256' },
    keyMaterial, 256
  )
  return Array.from(new Uint8Array(bits))
    .map(b => b.toString(16).padStart(2, '0')).join('')
}

export function buildClientSalt(username: string, profile: string): string {
  return `${username.toLowerCase().trim()}:${profile}:casa-antenas-moveis-2025`
}

// ─── CSRF ─────────────────────────────────────────────────────────────────────

export function generateCSRFToken(): string {
  const arr = new Uint8Array(32)
  crypto.getRandomValues(arr)
  return Array.from(arr).map(b => b.toString(16).padStart(2, '0')).join('')
}

// ─── Força de senha ───────────────────────────────────────────────────────────

export interface PasswordStrength {
  score: number
  label: string
  color: string
  suggestions: string[]
}

export function checkPasswordStrength(pwd: string): PasswordStrength {
  const suggestions: string[] = []
  let score = 0
  if (pwd.length >= 8)          score++; else suggestions.push('Mínimo 8 caracteres')
  if (pwd.length >= 12)         score++; else suggestions.push('Prefira 12+ caracteres')
  if (/[A-Z]/.test(pwd))        score++; else suggestions.push('Adicione letras maiúsculas')
  if (/[0-9]/.test(pwd))        score++; else suggestions.push('Adicione números')
  if (/[^A-Za-z0-9]/.test(pwd)) score++; else suggestions.push('Adicione símbolos (!@#$...)')
  const levels = [
    { label: 'Muito fraca', color: '#D0021B' },
    { label: 'Fraca',       color: '#F5A100' },
    { label: 'Razoável',    color: '#F5C623' },
    { label: 'Forte',       color: '#7ED321' },
    { label: 'Forte',       color: '#7ED321' },
    { label: 'Muito forte', color: '#00D48A' },
  ]
  return { score, ...levels[score], suggestions }
}

// ─── Sanitização ──────────────────────────────────────────────────────────────

export function sanitizeInput(value: string): string {
  return value.replace(/[<>'"`;]/g, '').trim().slice(0, 128)
}

export function validateUsername(username: string): boolean {
  return /^[a-zA-Z0-9._@-]{3,64}$/.test(username)
}