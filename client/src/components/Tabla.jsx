// acciones es opcional: recibe la fila y devuelve sus botones.
export default function Tabla({ columnas, filas, acciones }) {
  return (
    <table className="tabla">
      <thead>
        <tr>
          {columnas.map(({ titulo }) => (
            <th key={titulo} scope="col">
              {titulo}
            </th>
          ))}
          {acciones && (
            <th scope="col">
              <span className="solo-lector">Acciones</span>
            </th>
          )}
        </tr>
      </thead>
      <tbody>
        {filas.map((fila) => (
          <tr key={fila._id} className={fila.activo === false ? 'de-baja' : undefined}>
            {columnas.map(({ titulo, valor }, i) =>
              i === 0 ? (
                <th key={titulo} scope="row">
                  {valor(fila)}
                  {fila.activo === false && <span>De baja</span>}
                </th>
              ) : (
                <td key={titulo} data-titulo={titulo}>
                  {valor(fila)}
                </td>
              ),
            )}
            {acciones && <td className="tabla-acciones">{acciones(fila)}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
