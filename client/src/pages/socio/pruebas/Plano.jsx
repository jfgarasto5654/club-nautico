import { useRef, useState } from 'react';
import { Aviso } from '../../../components/Avisos.jsx';
import { useDatos } from '../../../sesion/useDatos.js';
import { Codigo, Datos, Detalles } from './comun.jsx';

// Barco visto desde arriba, con la proa hacia afuera del muelle.
function Casco() {
  return (
    <svg viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 5Q0 2 4 2H58Q84 5 100 25Q84 45 58 48H4Q0 48 0 45z" />
    </svg>
  );
}

function Lugar({ codigo, puesto, elegido, alElegir }) {
  if (!puesto) return <li className="lugar-plano">{codigo}</li>;
  return (
    <li className="lugar-plano lugar-propio">
      <button type="button" aria-pressed={elegido} onClick={() => alElegir(puesto.id)}>
        <span className={puesto.barco ? 'barco' : undefined}>
          {puesto.barco && <Casco />}
          <span>
            <strong>{codigo}</strong>
            <span className="barco-nombre">{puesto.barco ? puesto.nombre : 'Tuyo'}</span>
          </span>
        </span>
      </button>
    </li>
  );
}

function Muelle({ zona, porCodigo, elegido, alElegir }) {
  const lugares = zona.amarres.map((numero) => `${zona.letra}-${numero}`);
  // Impares de un lado del muelle, pares del otro.
  const lados = [0, 1].map((lado) => lugares.filter((_, i) => i % 2 === lado));
  return (
    <section className="muelle">
      <h2>
        Zona {zona.letra} <span>{zona.tipoBarco}</span>
      </h2>
      <div className="muelle-agua">
        {lados.map((codigos, lado) => (
          <ul key={lado}>
            {codigos.map((codigo) => (
              <Lugar
                key={codigo}
                codigo={codigo}
                puesto={porCodigo.get(codigo)}
                elegido={porCodigo.get(codigo)?.id === elegido}
                alElegir={alElegir}
              />
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}

// Versión B: el club desde arriba, con los amarres del socio marcados.
export default function Plano({ puestos }) {
  const { datos, error } = useDatos('/socio/plano');
  const [elegido, setElegido] = useState(puestos[0].id);
  const panel = useRef(null);

  const actual = puestos.find(({ id }) => id === elegido);
  const otros = puestos.filter(({ id }) => id !== elegido);
  const porCodigo = new Map(puestos.filter((p) => p.codigo).map((p) => [p.codigo, p]));

  function elegirEnPlano(id) {
    setElegido(id);
    // En el celular el panel queda abajo del plano: lo acerca si no se ve.
    panel.current.scrollIntoView({ block: 'nearest' });
  }

  return (
    <>
      <h1>Tus barcos en el club</h1>
      <div className="plano-marco">
        <div>
          {error && <Aviso>{error}</Aviso>}
          {!error && !datos && <p>Cargando el plano…</p>}
          {datos && (
            <div className="plano">
              {datos.zonas.map((zona) => (
                <Muelle
                  key={zona.letra}
                  zona={zona}
                  porCodigo={porCodigo}
                  elegido={elegido}
                  alElegir={elegirEnPlano}
                />
              ))}
            </div>
          )}
          <p className="plano-nota">
            Es un esquema: no está a escala y la ubicación es orientativa. Tocá uno de tus amarres para
            ver sus datos.
          </p>
        </div>
        <div className="plano-panel" ref={panel}>
          <section aria-live="polite">
            <Codigo codigo={actual.codigo} />
            <div>
              <h2>{actual.nombre}</h2>
              <Datos {...actual} />
              <Detalles key={actual.id} {...actual} />
            </div>
          </section>
          {otros.length > 0 && (
            <ul className="plano-otros">
              {otros.map((puesto) => (
                <li key={puesto.id}>
                  <button type="button" onClick={() => setElegido(puesto.id)}>
                    <strong className={puesto.codigo ? undefined : 'falta'}>
                      {puesto.codigo ?? 'Sin amarre'}
                    </strong>
                    <span>{puesto.nombre}</span>
                  </button>
                  {puesto.amarre && <Datos {...puesto} />}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
