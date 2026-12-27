import { Router } from 'express';
import { requiereRol, requiereSesion } from '../middlewares/acceso.js';

const router = Router();

// Protege todas las rutas de este archivo.
router.use(requiereSesion, requiereRol('empleado'));

router.get('/perfil', (req, res) => {
  res.json(req.usuario.empleado);
});

export default router;
