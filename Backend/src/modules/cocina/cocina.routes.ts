import { Router } from 'express';
import { CocinaController } from './cocina.controller';
import { autenticar } from '../../middlewares/auth.middleware';
import { asyncHandler } from '../../middlewares/error.middleware';

const router = Router();

router.use(autenticar);

router.get('/pedidos', asyncHandler(CocinaController.obtenerPedidos));
router.patch('/items/:id/estado', asyncHandler(CocinaController.actualizarEstado));

export default router;