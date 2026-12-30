import { zonasConOcupacion } from '../utils/ocupacion.js';

export async function verResumen(req, res) {
  res.json({ zonas: await zonasConOcupacion() });
}

export async function listarZonas(req, res) {
  res.json(await zonasConOcupacion());
}
