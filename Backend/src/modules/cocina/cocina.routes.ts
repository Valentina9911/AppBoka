import { Router } from 'express';
import { CocinaController } from './cocina.controller';
import { autenticar } from '../../middlewares/auth.middleware';
import { autorizar } from '../../middlewares/rbac.middleware';
import { asyncHandler } from '../../middlewares/error.middleware';

const router = Router();

router.use(autenticar);

router.get('/pedidos', autorizar('cocina:ver'), asyncHandler(CocinaController.obtenerPedidos));
router.patch('/items/:id/estado', autorizar('cocina:actualizar'), asyncHandler(CocinaController.actualizarEstado));

export default router;
