import { Router } from 'express';
import { ProductosController } from './productos.controller';
import { autenticar } from '../../middlewares/auth.middleware';
import { autorizar } from '../../middlewares/rbac.middleware';

const router = Router();

router.use(autenticar);

router.get('/categorias', ProductosController.listarCategorias);
router.post('/categorias', autorizar('catalogo:editar'), ProductosController.crearCategoria);
router.put('/categorias/:id', autorizar('catalogo:editar'), ProductosController.actualizarCategoria);
router.delete('/categorias/:id', autorizar('catalogo:editar'), ProductosController.eliminarCategoria);

router.get('/', ProductosController.listar);
router.post('/', autorizar('catalogo:editar'), ProductosController.crear);
router.put('/:id', autorizar('catalogo:editar'), ProductosController.actualizar);

router.get('/:id/receta', ProductosController.obtenerReceta);
router.post('/:id/receta', autorizar('catalogo:editar'), ProductosController.agregarIngrediente);
router.delete('/:id/receta/:ingredienteId', autorizar('catalogo:editar'), ProductosController.eliminarIngrediente);

export default router;