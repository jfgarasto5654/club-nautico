import { formatoNumero } from '../../formato.js';

export const lecturasDe = ({ lecturaAgua, lecturaLuz, mantenimiento }) => [
  ['Agua', formatoNumero(lecturaAgua)],
  ['Luz', formatoNumero(lecturaLuz)],
  ['Mantenimiento', mantenimiento ? 'Contratado' : 'No contratado'],
];

// Quién está en un amarre que compró el socio, sin nombrar los barcos de otros.
export const queHay = (ocupado) => (ocupado ? 'Lo ocupa otro barco' : 'Libre');

// Une en una sola lista los barcos del socio y los amarres que compró y no usa.
export function armarPuestos({ barcos, otrosAmarres }) {
  const puestos = [
    ...barcos.map((barco) => ({
      id: barco.id,
      nombre: barco.nombre,
      codigo: barco.amarre?.codigo ?? null,
      amarre: barco.amarre,
      barco,
    })),
    ...otrosAmarres.map((amarre) => ({
      id: amarre.codigo,
      nombre: queHay(amarre.ocupado),
      codigo: amarre.codigo,
      amarre,
      barco: null,
    })),
  ];
  // Primero los que tienen amarre, en orden; al final, los barcos sin amarre.
  return puestos.sort((a, b) => {
    if (!a.codigo || !b.codigo) return Boolean(b.codigo) - Boolean(a.codigo);
    return a.codigo.localeCompare(b.codigo, 'es', { numeric: true });
  });
}
