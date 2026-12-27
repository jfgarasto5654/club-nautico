import { Router } from 'express';
import { verResumen } from '../controllers/admin.controller.js';
import { requiereRol, requiereSesion } from '../middlewares/acceso.js';

const router = Router();

// Protege todas las rutas de este archivo.
router.use(requiereSesion, requiereRol('admin'));

router.get('/resumen', verResumen);

export default router;
