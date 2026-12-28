import { Router } from 'express';
import { verPerfil, verPlano } from '../controllers/socio.controller.js';
import { requiereRol, requiereSesion } from '../middlewares/acceso.js';

const router = Router();

// Protege todas las rutas de este archivo.
router.use(requiereSesion, requiereRol('socio'));

router.get('/perfil', verPerfil);
router.get('/plano', verPlano);

export default router;
