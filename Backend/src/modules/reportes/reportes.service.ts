import { query } from '../../config/database';

export class ReportesService {
  static async obtenerDashboard(fechaInicio: string, fechaFin: string) {
    const params = [fechaInicio, fechaFin];

    const ventasHoy = await query(`
      SELECT COUNT(id) as total_facturas, COALESCE(SUM(total), 0) as total_vendido
      FROM ventas WHERE DATE(created_at) BETWEEN $1 AND $2 AND anulada = false
    `, params);

    const pagosHoy = await query(`
      SELECT metodo_pago, COALESCE(SUM(monto), 0) as total
      FROM pagos_venta pv JOIN ventas v ON pv.venta_id = v.id
      WHERE DATE(v.created_at) BETWEEN $1 AND $2 AND v.anulada = false
      GROUP BY metodo_pago ORDER BY total DESC
    `, params);

    const topProductos = await query(`
      SELECT p.nombre, SUM(ci.cantidad) as cantidad_vendida
      FROM cuenta_items ci 
      JOIN cuentas c ON ci.cuenta_id = c.id
      JOIN ventas v ON v.cuenta_id = c.id
      JOIN productos p ON ci.producto_id = p.id
      WHERE DATE(v.created_at) BETWEEN $1 AND $2 AND v.anulada = false AND ci.estado != 'cancelado'
      GROUP BY p.id, p.nombre ORDER BY cantidad_vendida DESC LIMIT 10
    `, params);

    const ventasPeriodo = await query(`
      SELECT v.id, v.numero_factura, v.total, v.created_at, c.nombre as cliente_nombre, 
             u.nombre_completo as cajero_nombre, v.descuento, v.propina
      FROM ventas v 
      LEFT JOIN clientes c ON v.cliente_id = c.id 
      LEFT JOIN usuarios u ON v.cajero_id = u.id
      WHERE DATE(v.created_at) BETWEEN $1 AND $2 AND v.anulada = false
      ORDER BY v.created_at DESC
    `, params);

    return {
      resumen: {
        total_facturas: Number(ventasHoy.rows[0].total_facturas),
        total_vendido: Number(ventasHoy.rows[0].total_vendido)
      },
      pagos: pagosHoy.rows.map(r => ({ ...r, total: Number(r.total) })),
      top_productos: topProductos.rows.map(r => ({ ...r, cantidad_vendida: Number(r.cantidad_vendida) })),
      ultimas_ventas: ventasPeriodo.rows // Enviamos todas las del periodo
    };
  }
}