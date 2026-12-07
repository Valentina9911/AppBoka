import { query } from '../../config/database';
import { AppError } from '../../utils/AppError';

export class CocinaService {
  static async obtenerPedidosPendientes() {
    const resultado = await query(`
      SELECT 
        ci.id as item_id,
        ci.cantidad,
        ci.notas,
        ci.estado as item_estado,
        ci.created_at,
        p.nombre as producto_nombre,
        c.id as cuenta_id,
        m.nombre as mesa_nombre,
        u.nombre_completo as mesero_nombre
      FROM cuenta_items ci
      JOIN productos p ON ci.producto_id = p.id
      JOIN cuentas c ON ci.cuenta_id = c.id
      JOIN mesas m ON c.mesa_id = m.id
      LEFT JOIN usuarios u ON c.usuario_id = u.id
      
      -- Unimos el producto con su categoría para leer la configuración
      -- (Nota: Si en tu tabla productos la columna se llama diferente, ajusta "p.categoria_id")
      LEFT JOIN categorias cat ON p.categoria_id = cat.id 
      
      WHERE ci.estado IN ('pendiente', 'preparando', 'cancelado')
        AND c.estado = 'abierta'
        -- REGLA DE ENRUTAMIENTO: Si es null (no tiene categoría) o es true, va a cocina. Si es false, se ignora.
        AND COALESCE(cat.enviar_cocina, true) = true
        
      ORDER BY ci.created_at ASC
    `);

    const tickets: Record<string, any> = {};
    
    resultado.rows.forEach(row => {
      if (!tickets[row.cuenta_id]) {
        tickets[row.cuenta_id] = {
          cuenta_id: row.cuenta_id,
          mesa_nombre: row.mesa_nombre,
          mesero_nombre: row.mesero_nombre,
          fecha_pedido: row.created_at,
          items: []
        };
      }
      tickets[row.cuenta_id].items.push({
        item_id: row.item_id,
        producto_nombre: row.producto_nombre,
        cantidad: row.cantidad,
        notas: row.notas,
        estado: row.item_estado,
        tiempo_espera: new Date().getTime() - new Date(row.created_at).getTime()
      });
    });

    return Object.values(tickets);
  }

  static async actualizarEstadoItem(itemId: string, nuevoEstado: string) {
    const estadosValidos = ['pendiente', 'preparando', 'listo', 'entregado', 'cancelado'];
    if (!estadosValidos.includes(nuevoEstado)) {
      throw new AppError(`Estado inválido. Use: ${estadosValidos.join(', ')}`, 400);
    }

    const resultado = await query(
      `UPDATE cuenta_items SET estado = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
      [nuevoEstado, itemId]
    );
    if (resultado.rows.length === 0) throw new AppError('Item no encontrado', 404);
    return resultado.rows[0];
  }
}