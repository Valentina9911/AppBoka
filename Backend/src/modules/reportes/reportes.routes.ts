import { Router } from 'express';
import { ReportesController } from './reportes.controller';
import { autenticar } from '../../middlewares/auth.middleware';
import { autorizar } from '../../middlewares/rbac.middleware';
import { asyncHandler } from '../../middlewares/error.middleware';

const router = Router();

router.get('/dashboard', autenticar, autorizar('reportes:ventas'), asyncHandler(ReportesController.dashboard));

export default router;