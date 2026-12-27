import { Router } from 'express';
import { cambiarClave, ingresar, salir, verSesion } from '../controllers/auth.controller.js';
import { limiteDeIntentos, requiereSesion } from '../middlewares/acceso.js';

const router = Router();

router.post('/login', limiteDeIntentos, ingresar);
router.post('/logout', salir);
router.get('/me', requiereSesion, verSesion);
router.patch('/clave', requiereSesion, limiteDeIntentos, cambiarClave);

export default router;
