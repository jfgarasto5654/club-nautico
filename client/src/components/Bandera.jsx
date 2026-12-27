// Banderas del Código Internacional de Señales: cada letra tiene la suya.
// Todas se dibujan en un cuadrado de 60 x 60, con el mástil a la izquierda.
const ROJO = '#c8202f';
const AZUL = '#1551a0';
const AMARILLO = '#f9cf1c';
const BLANCO = '#ffffff';
const NEGRO = '#15181b';

const rect = (x, y, ancho, alto, color) => ({ d: `M${x} ${y}h${ancho}v${alto}h${-ancho}z`, color });
const figura = (puntos, color) => ({ d: `M${puntos}z`, color });
const fondo = (color) => rect(0, 0, 60, 60, color);
const verticales = (...colores) =>
  colores.map((color, i) => rect((60 / colores.length) * i, 0, 60 / colores.length, 60, color));
const horizontales = (...colores) =>
  colores.map((color, i) => rect(0, (60 / colores.length) * i, 60, 60 / colores.length, color));
const cuartos = (a, b, c, d) => [
  rect(0, 0, 30, 30, a),
  rect(30, 0, 30, 30, b),
  rect(0, 30, 30, 30, c),
  rect(30, 30, 30, 30, d),
];
const cruz = (color) => [rect(24, 0, 12, 60, color), rect(0, 24, 60, 12, color)];
const aspa = (color) => [
  figura('0 0L9 0 60 51 60 60 51 60 0 9', color),
  figura('60 0L60 9 9 60 0 60 0 51 51 0', color),
];

const COLA = 'M0 0L60 0 45 30 60 60 0 60z';
const CUADRADA = 'M0 0h60v60h-60z';

const BANDERAS = {
  A: [rect(0, 0, 30, 60, BLANCO), figura('30 0L60 0 45 30 60 60 30 60', AZUL)],
  B: [{ d: COLA, color: ROJO }],
  C: horizontales(AZUL, BLANCO, ROJO, BLANCO, AZUL),
  D: [fondo(AMARILLO), rect(0, 15, 60, 30, AZUL)],
  E: horizontales(AZUL, ROJO),
  F: [fondo(BLANCO), figura('30 0L60 30 30 60 0 30', ROJO)],
  G: verticales(AMARILLO, AZUL, AMARILLO, AZUL, AMARILLO, AZUL),
  H: verticales(BLANCO, ROJO),
  I: [fondo(AMARILLO), { d: 'M30 15a15 15 0 1 0 0 30a15 15 0 1 0 0-30z', color: NEGRO }],
  J: horizontales(AZUL, BLANCO, AZUL),
  K: verticales(AMARILLO, AZUL),
  L: cuartos(AMARILLO, NEGRO, NEGRO, AMARILLO),
  M: [fondo(AZUL), ...aspa(BLANCO)],
  N: Array.from({ length: 16 }, (_, i) => {
    const [columna, fila] = [i % 4, Math.floor(i / 4)];
    return rect(columna * 15, fila * 15, 15, 15, (columna + fila) % 2 ? BLANCO : AZUL);
  }),
  O: [fondo(AMARILLO), figura('0 0L60 0 60 60', ROJO)],
  P: [fondo(AZUL), rect(20, 20, 20, 20, BLANCO)],
  Q: [fondo(AMARILLO)],
  R: [fondo(ROJO), ...cruz(AMARILLO)],
  S: [fondo(BLANCO), rect(20, 20, 20, 20, AZUL)],
  T: verticales(ROJO, BLANCO, AZUL),
  U: cuartos(ROJO, BLANCO, BLANCO, ROJO),
  V: [fondo(BLANCO), ...aspa(ROJO)],
  W: [fondo(AZUL), rect(10, 10, 40, 40, BLANCO), rect(20, 20, 20, 20, ROJO)],
  X: [fondo(BLANCO), ...cruz(AZUL)],
  Y: [
    fondo(AMARILLO),
    figura('12 0L24 0 0 24 0 12', ROJO),
    figura('36 0L48 0 0 48 0 36', ROJO),
    figura('60 0L60 12 12 60 0 60', ROJO),
    figura('60 24L60 36 36 60 24 60', ROJO),
    figura('60 48L60 60 48 60', ROJO),
  ],
  Z: [
    figura('0 0L60 0 30 30', AMARILLO),
    figura('60 0L60 60 30 30', AZUL),
    figura('60 60L0 60 30 30', ROJO),
    figura('0 60L0 0 30 30', NEGRO),
  ],
};

// Es decorativa: la letra siempre aparece escrita al lado o en el texto.
export default function Bandera({ letra, lado = 40 }) {
  const contorno = letra === 'A' || letra === 'B' ? COLA : CUADRADA;
  return (
    <svg className="bandera" width={lado} height={lado} viewBox="-1 -1 62 62" aria-hidden="true">
      {BANDERAS[letra]?.map(({ d, color }, i) => (
        <path key={i} d={d} fill={color} />
      ))}
      <path d={contorno} fill="none" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}
