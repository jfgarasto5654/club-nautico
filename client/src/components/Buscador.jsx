export default function Buscador({ valor, alCambiar }) {
  return (
    <label className="buscador">
      <span className="solo-lector">Buscar</span>
      <input
        type="search"
        placeholder="Buscar"
        value={valor}
        onChange={(evento) => alCambiar(evento.target.value)}
      />
    </label>
  );
}
