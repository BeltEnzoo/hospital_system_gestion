/** Tipos de estudio — diagnóstico por imágenes (hospital) */
export const TIPOS_ESTUDIO_IMAGEN = [
  'radiografia',
  'tomografia',
  'mamografia',
  'ecografia',
  'endoscopia',
];

export const ESTUDIOS_IMAGEN = [
  { slug: 'radiografias', tipo: 'radiografia', label: 'Radiografías', icon: '📋' },
  { slug: 'tomografias', tipo: 'tomografia', label: 'Tomografías', icon: '🖥️' },
  { slug: 'mamografias', tipo: 'mamografia', label: 'Mamografías', icon: '📷' },
  { slug: 'ecografias', tipo: 'ecografia', label: 'Ecografías', icon: '🔍' },
  { slug: 'endoscopias', tipo: 'endoscopia', label: 'Endoscopías', icon: '🔬' },
];

export const getEstudioBySlug = (slug) =>
  ESTUDIOS_IMAGEN.find((e) => e.slug === slug) || null;

export const getEstudioLabel = (tipo) => {
  const found = ESTUDIOS_IMAGEN.find((e) => e.tipo === tipo);
  return found ? found.label : tipo;
};

export const getEstudioIcon = (tipo) => {
  const found = ESTUDIOS_IMAGEN.find((e) => e.tipo === tipo);
  return found ? found.icon : '🏥';
};

/** Items de sidebar por prefijo de ruta (badges opcionales: { ecografia: 2, ... }) */
export const buildSidebarEstudiosItems = (basePath, badges = {}) =>
  ESTUDIOS_IMAGEN.map((e) => ({
    to: `${basePath}/${e.slug}`,
    label: e.label,
    icon: e.icon,
    badge: badges[e.tipo] > 0 ? badges[e.tipo] : 0,
  }));
