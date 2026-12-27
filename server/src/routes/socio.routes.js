import { Router } from 'express';
import { requiereRol, requiereSesion } from '../middlewares/acceso.js';

const router = Router();

// Protege todas las rutas de este archivo.
router.use(requiereSesion, requiereRol('socio'));

// El socio sale de la sesión, nunca de la dirección: nadie puede pedir los datos de otro.
router.get('/perfil', (req, res) => {
  res.json(req.usuario.socio);
});

export default router;
