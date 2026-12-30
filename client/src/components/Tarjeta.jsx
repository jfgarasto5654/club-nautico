// Tarjeta de una lista: el nombre a la izquierda y el código del amarre o la zona en grande.
// queEs aclara el código a quien usa un lector de pantalla. Sin código se muestra falta.
export default function Tarjeta({ titulo, codigo, queEs = 'Amarre', falta = 'Sin amarre', children }) {
  return (
    <li className="tarjeta">
      <div className="tarjeta-titulo">
        <h2 className="inicial-mayuscula">{titulo}</h2>
        {codigo ? (
          <p className="tarjeta-codigo">
            <span className="solo-lector">{queEs} </span>
            {codigo}
          </p>
        ) : (
          <p className="tarjeta-falta">{falta}</p>
        )}
      </div>
      <div className="tarjeta-cuerpo">{children}</div>
    </li>
  );
}
