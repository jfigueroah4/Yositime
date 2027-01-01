import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let cachedClient: SupabaseClient | null = null

export function getStorageBucket(): string {
  return process.env.SUPABASE_STORAGE_BUCKET || 'fotos'
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  return Boolean(url && key && url.startsWith('http'))
}

export function getSupabaseAdmin(): SupabaseClient {
  if (typeof window !== 'undefined') {
    throw new Error('getSupabaseAdmin solo puede ejecutarse en el servidor.')
  }

  const url = process.env.SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !serviceRoleKey) {
    throw new Error(
      'Faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en las variables de entorno del servidor.'
    )
  }

  if (!cachedClient) {
    cachedClient = createClient(url, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  }

  return cachedClient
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
