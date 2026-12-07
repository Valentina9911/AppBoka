import { Request, Response } from 'express';
import { ReportesService } from './reportes.service';

export class ReportesController {
  static async dashboard(req: Request, res: Response): Promise<void> {
    const hoy = new Date().toISOString().split('T')[0];
    const fechaInicio = (req.query.inicio as string) || hoy;
    const fechaFin = (req.query.fin as string) || hoy;

    const data = await ReportesService.obtenerDashboard(fechaInicio, fechaFin);
    
    res.status(200).json({ success: true, message: 'Dashboard generado', data, statusCode: 200 });
  }
}