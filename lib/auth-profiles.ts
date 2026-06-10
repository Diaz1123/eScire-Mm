// Definición de los tres perfiles de acceso de la app.
// Cada perfil corresponde a una cuenta de servicio interna de Firebase Auth
// protegida por contraseña; el correo nunca se muestra en la interfaz.

export type ProfileRole = 'member' | 'coordinator' | 'board';

export interface ProfileDef {
  role: ProfileRole;
  email: string;
  label: string;
  description: string;
  icon: string;
  accent: string;
}

export const PROFILES: Record<ProfileRole, ProfileDef> = {
  member: {
    role: 'member',
    email: 'member@escire-mm.app',
    label: 'Miembro TI',
    description: 'Registra y gestiona tus actividades diarias',
    icon: '🧑‍💻',
    accent: 'emerald',
  },
  coordinator: {
    role: 'coordinator',
    email: 'coordinator@escire-mm.app',
    label: 'Coordinador',
    description: 'Supervisa el avance y la carga de tu equipo',
    icon: '🧭',
    accent: 'blue',
  },
  board: {
    role: 'board',
    email: 'board@escire-mm.app',
    label: 'Junta / CEO',
    description: 'Panorama corporativo y gestión organizacional',
    icon: '👑',
    accent: 'purple',
  },
};

export function profileForEmail(email: string | null | undefined): ProfileRole | null {
  if (!email) return null;
  const found = (Object.values(PROFILES) as ProfileDef[]).find(p => p.email === email);
  return found ? found.role : null;
}

// Documento de identidad fijo del perfil Junta/CEO en la colección users.
export const BOARD_PERSON_UID = 'board_ceo';
