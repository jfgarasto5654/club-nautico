import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../api.js';
import { SesionContext } from './SesionContext.js';

const COMPROBANDO = { cargando: true, usuario: null, error: null };

export default function SesionProvider({ children }) {
  const [estado, setEstado] = useState(COMPROBANDO);

  const comprobar = useCallback(async (signal) => {
    try {
      const usuario = await api('/auth/me', { signal });
      setEstado({ cargando: false, usuario, error: null });
    } catch (error) {
      if (error.name === 'AbortError') return;
      // 401 significa que nadie ingresó todavía: no es una falla.
      setEstado({ cargando: false, usuario: null, error: error.estado === 401 ? null : error.message });
    }
  }, []);

  useEffect(() => {
    const controlador = new AbortController();
    comprobar(controlador.signal);
    return () => controlador.abort();
  }, [comprobar]);

  const valor = useMemo(
    () => ({
      ...estado,
      async ingresar(email, clave) {
        const usuario = await api('/auth/login', { metodo: 'POST', datos: { email, clave } });
        setEstado({ cargando: false, usuario, error: null });
      },
      async salir() {
        await api('/auth/logout', { metodo: 'POST' });
        setEstado({ cargando: false, usuario: null, error: null });
      },
      reintentar() {
        setEstado(COMPROBANDO);
        comprobar();
      },
    }),
    [estado, comprobar],
  );

  return <SesionContext value={valor}>{children}</SesionContext>;
}
