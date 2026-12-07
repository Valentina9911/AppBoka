import { Router } from 'express';
import { CategoriasController } from './categorias.controller';
import { autenticar } from '../../middlewares/auth.middleware';
import { autorizar } from '../../middlewares/rbac.middleware';
import { asyncHandler } from '../../middlewares/error.middleware';

const router = Router();

router.use(autenticar);

router.get('/', asyncHandler(CategoriasController.obtener));
router.post('/', autorizar('catalogo:editar'), asyncHandler(CategoriasController.crear));
router.delete('/:id', autorizar('catalogo:editar'), asyncHandler(CategoriasController.eliminar));

router.patch('/:id/cocina', autorizar('catalogo:editar'), asyncHandler(CategoriasController.toggleCocina));

export default router;