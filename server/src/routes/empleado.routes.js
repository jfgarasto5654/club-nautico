import { Router } from 'express';
import {
  verEmbarcaciones,
  verPerfil,
  verZona,
  verZonas,
} from '../controllers/empleado.controller.js';
import { requiereRol, requiereSesion } from '../middlewares/acceso.js';

const router = Router();

// Protege todas las rutas de este archivo.
router.use(requiereSesion, requiereRol('empleado'));

router.get('/perfil', verPerfil);
router.get('/zonas', verZonas);
router.get('/zonas/:id', verZona);
router.get('/embarcaciones', verEmbarcaciones);

export default router;
