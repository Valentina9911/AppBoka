import { Router } from 'express';
import { ModificadoresController } from './modificadores.controller';
import { autenticar } from '../../middlewares/auth.middleware';
import { autorizar } from '../../middlewares/rbac.middleware';
import { asyncHandler } from '../../middlewares/error.middleware';

const router = Router();

router.use(autenticar);

// Consultas: cualquier usuario con sesión (el POS las necesita para tomar pedidos)
router.get('/grupos', asyncHandler(ModificadoresController.obtenerGrupos));
router.get('/vincular/:productoId', asyncHandler(ModificadoresController.obtenerVinculosProducto));

// Cambios al catálogo: solo personal autorizado
router.post('/grupos', autorizar('catalogo:editar'), asyncHandler(ModificadoresController.crearGrupo));
router.delete('/grupos/:id', autorizar('catalogo:editar'), asyncHandler(ModificadoresController.eliminarGrupo));
router.post('/grupos/:grupoId/opciones', autorizar('catalogo:editar'), asyncHandler(ModificadoresController.agregarModificador));
router.delete('/opciones/:id', autorizar('catalogo:editar'), asyncHandler(ModificadoresController.eliminarModificador));
router.post('/vincular/:productoId', autorizar('catalogo:editar'), asyncHandler(ModificadoresController.vincularGruposAProducto));

export default router;
