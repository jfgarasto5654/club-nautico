import { Router } from 'express';
import { TIPOS_BARCO } from '../config/constantes.js';
import * as amarres from '../controllers/admin/amarres.js';
import * as asignacionesAmarre from '../controllers/admin/asignacionesAmarre.js';
import * as asignacionesEmpleado from '../controllers/admin/asignacionesEmpleado.js';
import * as embarcaciones from '../controllers/admin/embarcaciones.js';
import * as empleados from '../controllers/admin/empleados.js';
import { listarZonas, verResumen } from '../controllers/admin.controller.js';
import * as socios from '../controllers/admin/socios.js';
import * as usuarios from '../controllers/admin/usuarios.js';
import * as zonas from '../controllers/admin/zonas.js';
import { requiereRol, requiereSesion } from '../middlewares/acceso.js';

const router = Router();

// Protege todas las rutas de este archivo.
router.use(requiereSesion, requiereRol('admin'));

router.get('/resumen', verResumen);
router.get('/tipos-barco', (req, res) => res.json(TIPOS_BARCO));

const recursos = {
  socios,
  embarcaciones,
  zonas: { ...zonas, listar: listarZonas },
  amarres,
  empleados,
  usuarios,
  'asignaciones-empleado': asignacionesEmpleado,
};
for (const [nombre, { listar, crear, editar, quitar }] of Object.entries(recursos)) {
  router.route(`/${nombre}`).get(listar).post(crear);
  router.route(`/${nombre}/:id`).patch(editar).delete(quitar);
}
router.post('/usuarios/:id/restablecer-clave', usuarios.restablecerClave);

router.route('/asignaciones-amarre').get(asignacionesAmarre.listar).post(asignacionesAmarre.asignar);
router.get('/asignaciones-amarre/libres/:id', asignacionesAmarre.listarLibres);
router.post('/asignaciones-amarre/:id/liberar', asignacionesAmarre.liberar);

export default router;
