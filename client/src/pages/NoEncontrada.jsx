import { Link } from 'react-router';
import Suelta from '../components/Suelta.jsx';

export default function NoEncontrada() {
  return (
    <Suelta titulo="Esta página no existe">
      <p>
        Revisá la dirección o <Link to="/">volvé al inicio</Link>.
      </p>
    </Suelta>
  );
}
