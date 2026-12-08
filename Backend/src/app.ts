
import express from 'express';
import cors from 'cors';
import { errorHandler } from './middlewares/error.middleware';

import authRoutes from './modules/auth/auth.routes';
import clientesRoutes from './modules/clientes/clientes.routes';
import mesasRoutes from './modules/mesas/mesas.routes';
import cuentasRoutes from './modules/cuentas/cuentas.routes';
import ventasRoutes from './modules/ventas/ventas.routes';
import productosRoutes from './modules/productos/productos.routes';
import usuariosRoutes from './modules/usuarios/usuarios.routes';
import cajaRoutes from './modules/caja/caja.routes';
import reportesRoutes from './modules/reportes/reportes.routes';
import configuracionRoutes from './modules/configuracion/configuracion.routes';
import cocinaRoutes from './modules/cocina/cocina.routes'; // Añade esto arriba
import categoriasRoutes from './modules/categorias/categorias.routes';
import modificadoresRoutes from './modules/modificadores/modificadores.routes';

// En producción no se permite el secreto de ejemplo: está publicado en el repositorio.
if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
  throw new Error('Falta la variable de entorno JWT_SECRET');
}

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV === 'development') {
  app.use((req, _res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
  });
}

const apiRouter = express.Router();

apiRouter.use('/auth', authRoutes);
apiRouter.use('/clientes', clientesRoutes);
apiRouter.use('/mesas', mesasRoutes);
apiRouter.use('/cuentas', cuentasRoutes);
apiRouter.use('/ventas', ventasRoutes);
apiRouter.use('/productos', productosRoutes);
apiRouter.use('/usuarios', usuariosRoutes);
apiRouter.use('/caja', cajaRoutes);
apiRouter.use('/reportes', reportesRoutes);
apiRouter.use('/configuracion', configuracionRoutes);
apiRouter.use('/cocina', cocinaRoutes);
apiRouter.use('/categorias', categoriasRoutes); 
apiRouter.use('/modificadores', modificadoresRoutes);


app.use('/api', apiRouter);

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Ruta no encontrada',
    statusCode: 404
  });
});

app.use(errorHandler);

export default app;
