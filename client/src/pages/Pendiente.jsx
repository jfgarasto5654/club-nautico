import Pagina from '../components/Pagina.jsx';

export default function Pendiente({ nombre, etapa }) {
  return (
    <Pagina titulo={nombre}>
      <p className="tarjeta">Esta sección se construye en la etapa {etapa}.</p>
    </Pagina>
  );
}
