export const ROLE_LABELS = {
  admin: "Administrador",
  leader: "Líder de ministerio",
  server: "Servidor",
} as const;

export const CATEGORY_LABELS = {
  sonido: "Equipos de sonido",
  instrumentos: "Instrumentos",
  microfonos: "Micrófonos",
  cables: "Cables",
  iluminacion: "Iluminación",
  multimedia: "Multimedia",
  otros: "Otros",
} as const;

export const STATUS_LABELS = {
  operativo: "Operativo",
  en_mantenimiento: "En mantenimiento",
  requiere_ajuste: "Requiere ajuste",
  danado: "Dañado",
  prestado: "Prestado",
} as const;

export const MAINT_KIND_LABELS = {
  preventivo: "Preventivo",
  correctivo: "Correctivo",
  ajuste: "Ajuste",
} as const;

export const EVENT_TYPE_LABELS = {
  servicio: "Servicio",
  ensayo: "Ensayo",
  actividad: "Actividad",
  evento: "Evento",
} as const;

export const ATTENDANCE_LABELS = {
  pendiente: "Pendiente",
  confirmado: "Confirmado",
  no_puede: "No puede asistir",
} as const;

export const URGENCY_LABELS = {
  vencido: "Vencido",
  proximo: "Próximo a vencer",
  al_dia: "Al día",
} as const;

export type Role = keyof typeof ROLE_LABELS;
export type Category = keyof typeof CATEGORY_LABELS;
export type ItemStatus = keyof typeof STATUS_LABELS;
export type MaintKind = keyof typeof MAINT_KIND_LABELS;
export type EventType = keyof typeof EVENT_TYPE_LABELS;
export type Attendance = keyof typeof ATTENDANCE_LABELS;
export type Urgency = keyof typeof URGENCY_LABELS;

export const CATEGORIES = Object.keys(CATEGORY_LABELS) as Category[];
export const STATUSES = Object.keys(STATUS_LABELS) as ItemStatus[];
export const MAINT_KINDS = Object.keys(MAINT_KIND_LABELS) as MaintKind[];
export const EVENT_TYPES = Object.keys(EVENT_TYPE_LABELS) as EventType[];
export const ROLES = Object.keys(ROLE_LABELS) as Role[];
