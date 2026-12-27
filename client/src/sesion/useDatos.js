import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useSesion } from './SesionContext.js';

// Pide datos a la API al abrir una pantalla. Si la sesión venció, vuelve al ingreso.
export function useDatos(ruta) {
  const { reintentar } = useSesion();
  const [estado, setEstado] = useState({ datos: null, error: null });

  useEffect(() => {
    const controlador = new AbortController();
    api(ruta, { signal: controlador.signal }).then(
      (datos) => setEstado({ datos, error: null }),
      (error) => {
        if (error.name === 'AbortError') return;
        if (error.estado === 401) reintentar();
        else setEstado({ datos: null, error: error.message });
      },
    );
    return () => controlador.abort();
    // reintentar cambia con cada render del proveedor y no debe repetir el pedido.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ruta]);

  return estado;
}
