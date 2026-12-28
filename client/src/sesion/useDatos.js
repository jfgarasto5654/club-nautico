import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import { useSesion } from './SesionContext.js';

// Pide datos a la API al abrir una pantalla. Si la sesión venció, vuelve al ingreso.
// recargar los pide de nuevo y deja los anteriores a la vista mientras llegan.
export function useDatos(ruta) {
  const { reintentar } = useSesion();
  const [estado, setEstado] = useState({ datos: null, error: null });
  const [vuelta, setVuelta] = useState(0);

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
  }, [ruta, vuelta]);

  const recargar = useCallback(() => setVuelta((actual) => actual + 1), []);
  return { ...estado, recargar };
}
