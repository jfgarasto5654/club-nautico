import { Link } from 'react-router';

export default function NoEncontrada() {
  return (
    <main className="ancho contenido">
      <h1>Esta página no existe</h1>
      <p>
        Revisá la dirección o <Link to="/">volvé al inicio</Link>.
      </p>
    </main>
  );
}
