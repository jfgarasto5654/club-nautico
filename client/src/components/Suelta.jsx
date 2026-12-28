import Pagina from './Pagina.jsx';

// Pantalla sin menú lateral: solo la barra con el nombre del club.
export default function Suelta({ titulo, alta, children }) {
  return (
    <>
      <header className="barra">Club náutico</header>
      <main>
        <Pagina titulo={titulo} alta={alta}>
          <div className="tarjeta">{children}</div>
        </Pagina>
      </main>
    </>
  );
}
