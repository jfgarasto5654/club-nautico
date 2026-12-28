// Marco de cada pantalla: la foto del club, el rótulo con el título y el contenido apoyado encima.
export default function Pagina({ titulo, alta = false, children }) {
  return (
    <div className={alta ? 'pagina pagina-alta' : 'pagina'}>
      <div className="pagina-foto">
        <h1>{titulo}</h1>
      </div>
      <div className="pagina-cuerpo">{children}</div>
    </div>
  );
}
