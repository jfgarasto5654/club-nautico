import { useState } from 'react';
import { Codigo, Datos, Detalles } from './comun.jsx';

const ARCHIVO = '/foto-club.jpg';

// Versión C: una foto del club y, apoyados sobre ella, los paneles de cada barco.
export default function Foto({ puestos }) {
  const [hayFoto, setHayFoto] = useState(false);

  return (
    <>
      <div className={hayFoto ? 'foto' : 'foto foto-falta'}>
        <img src={ARCHIVO} alt="Muelles del club" hidden={!hayFoto} onLoad={() => setHayFoto(true)} />
        {!hayFoto && (
          <p>
            <strong>Falta la foto del club</strong>
            Horizontal, 2400 × 1000 px, JPG. Guardala como client/public{ARCHIVO}
          </p>
        )}
        <h1>Tus barcos en el club</h1>
      </div>
      <ul className="paneles">
        {puestos.map((puesto) => (
          <li key={puesto.id} className="panel">
            <div className="panel-titulo">
              <h2>{puesto.nombre}</h2>
              <Codigo codigo={puesto.codigo} />
            </div>
            <div>
              <Datos {...puesto} />
              <Detalles {...puesto} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
