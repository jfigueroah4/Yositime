export type CreadorInvitacion = 'yo' | 'ella'
export type EstadoInvitacion = 'pendiente' | 'aceptada' | 'rechazada'

export interface Plan {
  id: string
  titulo: string
  descripcion: string
  emoji: string
  imagen_url?: string | null
  activo: boolean
  created_at: string
}

export interface Invitacion {
  id: string
  creada_por: CreadorInvitacion
  plan_id: string | null
  titulo: string
  mensaje: string
  fecha: string | null
  estado: EstadoInvitacion
  created_at: string
  plan?: Pick<Plan, 'id' | 'emoji' | 'titulo' | 'descripcion'> | null
  foto_url?: string | null
}

export interface Foto {
  id: string
  invitacion_id: string | null
  ruta: string
  frase: string
  fecha: string
  created_at: string
  url: string | null
}

export interface MesResumen {
  year: number
  month: number // 1..12
  nombre: string
  cantidadPlanes: number
}
