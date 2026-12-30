// Lista de datos con su nombre. filas es una lista de [nombre, valor].
export default function Datos({ filas, chicos = false }) {
  return (
    <dl className={chicos ? 'datos-chicos' : 'tarjeta-datos'}>
      {filas.map(([nombre, valor]) => (
        <div key={nombre}>
          <dt>{nombre}</dt>
          <dd>{valor}</dd>
        </div>
      ))}
    </dl>
  );
}
