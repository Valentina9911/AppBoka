import { Request, Response } from 'express';
import { CocinaService } from './cocina.service';

export class CocinaController {
  static async obtenerPedidos(req: Request, res: Response) {
    const pedidos = await CocinaService.obtenerPedidosPendientes();
    res.status(200).json({ success: true, data: pedidos, statusCode: 200 });
  }

  static async actualizarEstado(req: Request, res: Response) {
    const itemId = req.params.id;
    const { estado } = req.body;
    
    const item = await CocinaService.actualizarEstadoItem(itemId, estado);
    res.status(200).json({ success: true, message: 'Estado actualizado', data: item, statusCode: 200 });
  }
}