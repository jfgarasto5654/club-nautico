import { Codigo, Datos, Detalles, letraDeZona } from './comun.jsx';

// Versión A: cada amarre es un cartel pintado del color de su zona.
export default function Carteles({ puestos }) {
  // El código más largo define el tamaño de letra, para que todos los carteles queden iguales.
  const letras = Math.max(...puestos.map(({ codigo }) => codigo?.length ?? 0), 3);

  return (
    <>
      <h1>Tus barcos en el club</h1>
      <ul className="carteles" style={{ '--letras': letras }}>
        {puestos.map((puesto) => (
          <li key={puesto.id} className="cartel" data-zona={letraDeZona(puesto.codigo) ?? 'ninguna'}>
            <div className="cartel-titulo">
              <Codigo codigo={puesto.codigo} />
              <h2>{puesto.nombre}</h2>
            </div>
            <div className="cartel-pie">
              <Datos {...puesto} />
              <Detalles {...puesto} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
