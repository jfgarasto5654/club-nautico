import { Router } from 'express';
import {
  verAmarres,
  verEmbarcaciones,
  verPerfil,
  verZonas,
} from '../controllers/socio.controller.js';
import { requiereRol, requiereSesion } from '../middlewares/acceso.js';

const router = Router();

// Protege todas las rutas de este archivo.
router.use(requiereSesion, requiereRol('socio'));

router.get('/perfil', verPerfil);
router.get('/embarcaciones', verEmbarcaciones);
router.get('/amarres', verAmarres);
router.get('/zonas', verZonas);

export default router;
