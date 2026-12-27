import { useEffect, useState } from 'react';

const SIN_RESPUESTA = { api: false, base: false };

async function consultarSalud(signal) {
  try {
    const respuesta = await fetch('/api/salud', { signal });
    return await respuesta.json();
  } catch (error) {
    if (error.name === 'AbortError') return null;
    // Con la API apagada, Vite responde un error que no es JSON.
    return SIN_RESPUESTA;
  }
}

function Estado({ nombre, conectada }) {
  return (
    <li className={conectada ? 'estado estado-ok' : 'estado estado-error'}>
      <span>{nombre}</span>
      <strong>{conectada ? 'Conectada' : 'Sin conexión'}</strong>
    </li>
  );
}

export default function App() {
  const [salud, setSalud] = useState(null);

  useEffect(() => {
    const controlador = new AbortController();
    consultarSalud(controlador.signal).then((resultado) => {
      if (resultado) setSalud(resultado);
    });
    return () => controlador.abort();
  }, []);

  return (
    <main>
      <h1>Club náutico</h1>
      {salud === null ? (
        <p>Comprobando la conexión…</p>
      ) : (
        <ul>
          <Estado nombre="API" conectada={salud.api} />
          <Estado nombre="Base de datos" conectada={salud.base} />
        </ul>
      )}
    </main>
  );
}
