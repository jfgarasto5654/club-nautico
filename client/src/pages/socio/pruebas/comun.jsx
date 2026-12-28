import { formatoFecha, formatoMetros, formatoNumero } from '../../../formato.js';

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
      nombre: amarre.ocupado ? 'Lo ocupa otro barco' : 'Libre',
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

export const letraDeZona = (codigo) => codigo?.split('-')[0];

export function Codigo({ codigo }) {
  return codigo ? (
    <p className="codigo">
      <span className="solo-lector">Amarre </span>
      {codigo}
    </p>
  ) : (
    <p className="codigo codigo-falta">Sin amarre</p>
  );
}

// Lo que se ve de entrada: agua, luz y mantenimiento.
export function Datos({ amarre, barco }) {
  if (!amarre) {
    return (
      <p className="pedido">
        Pedile a la administración un amarre para {barco.tipo}, con {formatoMetros(barco.manga)} de
        ancho y {formatoMetros(barco.calado)} de profundidad como mínimo.
      </p>
    );
  }
  return (
    <dl className="datos">
      <div>
        <dt>Agua</dt>
        <dd>{formatoNumero(amarre.lecturaAgua)}</dd>
      </div>
      <div>
        <dt>Luz</dt>
        <dd>{formatoNumero(amarre.lecturaLuz)}</dd>
      </div>
      <div>
        <dt>Mantenimiento</dt>
        <dd>{amarre.mantenimiento ? 'Contratado' : 'No contratado'}</dd>
      </div>
    </dl>
  );
}

export function Detalles({ amarre, barco }) {
  const filas = [
    amarre?.desde && ['En el amarre desde', formatoFecha(amarre.desde)],
    amarre?.fechaCompra && ['Compraste el amarre', formatoFecha(amarre.fechaCompra)],
    barco && ['Tipo', barco.tipo],
    barco && ['Matrícula', barco.matricula],
    barco && ['Eslora', formatoMetros(barco.eslora)],
    barco && ['Manga', formatoMetros(barco.manga)],
    barco && ['Calado', formatoMetros(barco.calado)],
    amarre && !barco && ['Admite barcos de tipo', amarre.zona.tipoBarco],
    amarre && ['Ancho del amarre', formatoMetros(amarre.zona.anchoAmarres)],
    amarre && ['Profundidad del amarre', formatoMetros(amarre.zona.profundidad)],
  ].filter(Boolean);

  return (
    <details className="detalles">
      <summary>Ver detalles</summary>
      <dl>
        {filas.map(([nombre, valor]) => (
          <div key={nombre}>
            <dt>{nombre}</dt>
            <dd>{valor}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
