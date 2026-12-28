const metros = (valor) => `${valor.toLocaleString('es-AR')} m`;

// Dice por qué un barco no puede ocupar un amarre de una zona. Si entra, devuelve null.
export function porQueNoEntra(barco, zona) {
  if (barco.tipo !== zona.tipoBarco) {
    return `la zona ${zona.letra} es para barcos de tipo ${zona.tipoBarco} y ${barco.nombre} es de tipo ${barco.tipo}`;
  }
  if (barco.manga > zona.anchoAmarres) {
    return `${barco.nombre} tiene ${metros(barco.manga)} de manga y el amarre, ${metros(zona.anchoAmarres)} de ancho`;
  }
  if (barco.calado > zona.profundidad) {
    return `${barco.nombre} tiene ${metros(barco.calado)} de calado y la zona, ${metros(zona.profundidad)} de profundidad`;
  }
  return null;
}
