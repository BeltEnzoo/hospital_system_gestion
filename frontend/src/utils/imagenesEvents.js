export const IMAGENES_ORDENES_UPDATED = 'imagenes-ordenes-updated';

export const notifyImagenesOrdenesUpdated = () => {
  window.dispatchEvent(new CustomEvent(IMAGENES_ORDENES_UPDATED));
};
