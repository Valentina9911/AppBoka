# Entrega BOKA · 10 de diciembre de 2026

Validación realizada el **8 de diciembre de 2026** sobre `main` (commit `791e4f8`), en Windows 11 con PostgreSQL local.

## Instalación y compilación

- [x] Clon limpio e instalación con `npm ci` en `Backend` y `Frontend`.
- [x] Base de datos vacía: las 11 migraciones (002 a 012) se aplican en orden.
- [x] Segunda ejecución de `npm run migrate`: no repite ninguna migración.
- [x] Compilación de backend y frontend sin errores.

## Pruebas de la API (base de datos temporal con datos ficticios)

| Caso | Resultado |
|---|---|
| Inicio de sesión del administrador | Correcto |
| Consulta sin sesión | Rechazada (401) |
| Crear categoría, producto, mesa y cliente | Correcto |
| Abrir y cerrar turno de caja | Correcto |
| Crear cuenta, agregar productos y verlos en cocina | Correcto |
| Pagar la cuenta | Correcto |
| Reporte del día frente a la venta (1 factura, $20.000, 2 unidades) | Coincide |
| Cambiar el método de pago | El reporte refleja el cambio |
| Anular la venta | El reporte la excluye |
| Usuario de cocina consulta comandas | Permitido |
| Usuario de cocina crea productos o consulta reportes | Rechazado (403) |
| Consultar configuración del negocio | Correcto |

## Pendiente de comprobar

- [ ] Recorrido de las pantallas en el navegador, revisando consola y solicitudes fallidas.
- [ ] Recetas, descuento de inventario y modificadores.
- [ ] Transferir, unir y dividir cuentas.
- [ ] Conciliación del cierre de caja con movimientos.
- [ ] Impresión de comandas y facturas en impresora térmica.
- [ ] Desconexión y recuperación de la red.
- [ ] Instalación en el restaurante.

## Incidencias conocidas

- `npm run lint` reporta 137 observaciones (134 errores y 3 advertencias), entre ellas usos de `any`. No impiden compilar.
- No hay pruebas automatizadas.

## Correcciones incluidas en esta entrega

- La fecha por defecto de Reportes usa la hora de Colombia; antes mostraba el día siguiente después de las 7 p. m.
