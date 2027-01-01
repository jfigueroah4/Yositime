import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const CF_REQUEST_CONTEXT_SYMBOL = Symbol.for('__cloudflare-request-context__')

function readEnv(name: string): string | undefined {
  // 1. En Cloudflare Pages (@cloudflare/next-on-pages), las variables y secretos viven en el request context.
  try {
    const cfCtx = (
      globalThis as unknown as Record<symbol, { env?: Record<string, unknown> } | undefined>
    )[CF_REQUEST_CONTEXT_SYMBOL]
    const cfValue = cfCtx?.env?.[name]
    if (typeof cfValue === 'string' && cfValue.trim()) {
      return cfValue.trim()
    }
  } catch {
    // Continuar con process.env
  }

  // 2. Fallback para desarrollo local (next dev) o runtimes Node.
  const nodeValue = process.env[name]
  return typeof nodeValue === 'string' && nodeValue.trim() ? nodeValue.trim() : undefined
}

export function getStorageBucket(): string {
  return readEnv('SUPABASE_STORAGE_BUCKET') || 'fotos'
}

export function isSupabaseConfigured(): boolean {
  const url = readEnv('SUPABASE_URL')
  const key = readEnv('SUPABASE_SERVICE_ROLE_KEY')
  return Boolean(url && key && url.startsWith('http'))
}

export function getSupabaseAdmin(): SupabaseClient {
  if (typeof window !== 'undefined') {
    throw new Error('getSupabaseAdmin solo puede ejecutarse en el servidor.')
  }

  const url = readEnv('SUPABASE_URL')
  const serviceRoleKey = readEnv('SUPABASE_SERVICE_ROLE_KEY')

  if (!url || !serviceRoleKey) {
    throw new Error(
      'Faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en las variables de entorno del servidor.'
    )
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  })
}

export async function createSignedFotoUrl(ruta: string, expiresIn = 3600): Promise<string | null> {
  if (!ruta) return null
  try {
    const supabase = getSupabaseAdmin()
    const { data, error } = await supabase.storage
      .from(getStorageBucket())
      .createSignedUrl(ruta, expiresIn)

    if (error || !data?.signedUrl) {
      return null
    }
    return data.signedUrl
  } catch {
    return null
  }
}
