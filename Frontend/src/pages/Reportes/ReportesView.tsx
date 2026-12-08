import { useEffect, useState } from 'react';
import api from '../../services/api';
import { TrendingUp, FileText, CreditCard, ShoppingBag, Award, Calendar, Download, Printer, Search } from 'lucide-react';

export const ReportesView = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  const hoyStr = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date());
  const [fechaInicio, setFechaInicio] = useState(hoyStr);
  const [fechaFin, setFechaFin] = useState(hoyStr);

  const fetchReportes = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/reportes/dashboard?inicio=${fechaInicio}&fin=${fechaFin}`);
      setData(response.data.data);
    } catch (error) {
      console.error('Error fetching dashboard data', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportes();
  }, []);

  const handleImprimir = () => {
    window.print();
  };

  const handleExportarExcel = () => {
    if (!data || data.ultimas_ventas.length === 0) return alert('No hay datos para exportar en estas fechas.');

    let csvContent = "Numero Factura,Fecha,Hora,Cajero,Cliente,Descuento,Propina,Total\n";

    data.ultimas_ventas.forEach((v: any) => {
      const fechaObj = new Date(v.created_at);
      const fechaStr = fechaObj.toLocaleDateString('es-CO');
      const horaStr = fechaObj.toLocaleTimeString('es-CO');
      const cliente = v.cliente_nombre || 'Consumidor Final';
      
      csvContent += `${v.numero_factura},${fechaStr},${horaStr},${v.cajero_nombre},${cliente},${v.descuento},${v.propina},${v.total}\n`;
    });

    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `BOKA_Ventas_${fechaInicio}_al_${fechaFin}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading && !data) {
    return <div className="p-8 text-center text-slate-500 font-bold text-lg flex-1 flex items-center justify-center">Generando métricas...</div>;
  }

  return (
    <>
      <style type="text/css" media="print">
        {`
          body * { visibility: hidden; }
          #dashboard-print, #dashboard-print * { visibility: visible; }
          #dashboard-print {
            position: absolute; left: 0; top: 0; width: 100%; margin: 0; padding: 20px;
          }
          .no-print { display: none !important; }
          /* Adaptaciones para papel A4 */
          .shadow-sm { box-shadow: none !important; border: 1px solid #ccc !important; }
        `}
      </style>

      <div className="p-6 md:p-8 h-full flex flex-col bg-slate-50 overflow-y-auto">
        
        {/* BARRA SUPERIOR DE CONTROLES (No se imprime) */}
        <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 mb-8 no-print">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900">Análisis Financiero</h1>
            <p className="text-slate-500 mt-1 text-lg">Métricas y base de datos de ventas.</p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 bg-white p-3 rounded-2xl border shadow-sm w-full xl:w-auto">
            <div className="flex items-center gap-2">
              <Calendar size={20} className="text-slate-400" />
              <input type="date" value={fechaInicio} onChange={(e) => setFechaInicio(e.target.value)} className="font-bold text-slate-700 outline-none cursor-pointer" />
            </div>
            <span className="text-slate-300 font-bold hidden sm:block">-</span>
            <div className="flex items-center gap-2">
              <input type="date" value={fechaFin} onChange={(e) => setFechaFin(e.target.value)} className="font-bold text-slate-700 outline-none cursor-pointer" />
            </div>
            <button onClick={fetchReportes} className="w-full sm:w-auto bg-indigo-50 text-indigo-600 hover:bg-indigo-100 px-4 py-2 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors">
              <Search size={18} /> Filtrar
            </button>
          </div>

          <div className="flex gap-3 w-full xl:w-auto">
            <button onClick={handleExportarExcel} className="flex-1 xl:flex-none flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-3 rounded-xl font-bold shadow-md shadow-emerald-600/20 transition-all">
              <Download size={20} /> Excel (CSV)
            </button>
            <button onClick={handleImprimir} className="flex-1 xl:flex-none flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-900 text-white px-4 py-3 rounded-xl font-bold shadow-md transition-all">
              <Printer size={20} /> PDF / Imprimir
            </button>
          </div>
        </div>

        {/* ZONA DE IMPRESIÓN DEL DASHBOARD */}
        {data ? (
          <div id="dashboard-print" className="space-y-6">
            
            <div className="hidden print:block mb-6 border-b pb-4">
              <h2 className="text-2xl font-black uppercase">Reporte de Ventas BOKA</h2>
              <p>Periodo: {fechaInicio} al {fechaFin}</p>
            </div>

            {/* TARJETAS PRINCIPALES */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-5">
                <div className="p-4 bg-emerald-100 text-emerald-600 rounded-2xl"><TrendingUp size={36} /></div>
                <div>
                  <p className="text-slate-500 font-bold text-sm uppercase tracking-wider">Ingresos Totales</p>
                  <p className="text-4xl font-black text-slate-900">${Number(data.resumen.total_vendido).toLocaleString()}</p>
                </div>
              </div>

              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-5">
                <div className="p-4 bg-indigo-100 text-indigo-600 rounded-2xl"><FileText size={36} /></div>
                <div>
                  <p className="text-slate-500 font-bold text-sm uppercase tracking-wider">Facturas Emitidas</p>
                  <p className="text-4xl font-black text-slate-900">{data.resumen.total_facturas}</p>
                </div>
              </div>

              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-center">
                <h3 className="text-slate-500 font-bold text-sm uppercase tracking-wider mb-3 flex items-center gap-2"><CreditCard size={18}/> Medio de Pago</h3>
                <div className="space-y-2">
                  {data.pagos.length === 0 ? (
                    <p className="text-sm text-slate-400 font-medium">No hay pagos registrados.</p>
                  ) : (
                    data.pagos.map((p: any) => (
                      <div key={p.metodo_pago} className="flex justify-between items-center text-sm">
                        <span className="font-bold text-slate-700 capitalize">{p.metodo_pago.replace('_', ' ')}</span>
                        <span className="font-black text-slate-900">${Number(p.total).toLocaleString()}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* TABLA DE VENTAS DEL PERIODO */}
              <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-slate-100 p-6 flex flex-col max-h-[600px]">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <ShoppingBag className="text-primary" size={24} />
                    <h2 className="text-xl font-extrabold text-slate-900">Historial de Facturas</h2>
                  </div>
                  <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-bold">
                    {data.ultimas_ventas.length} registros
                  </span>
                </div>
                
                <div className="overflow-x-auto flex-1 border border-slate-100 rounded-xl">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 sticky top-0">
                      <tr className="text-slate-500 border-b border-slate-100">
                        <th className="p-3 font-bold uppercase text-xs tracking-wider">Factura</th>
                        <th className="p-3 font-bold uppercase text-xs tracking-wider">Fecha / Hora</th>
                        <th className="p-3 font-bold uppercase text-xs tracking-wider">Cliente</th>
                        <th className="p-3 font-bold uppercase text-xs tracking-wider text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.ultimas_ventas.map((venta: any) => (
                        <tr key={venta.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                          <td className="p-3 font-bold text-slate-800">#{venta.numero_factura}</td>
                          <td className="p-3 text-slate-500 text-sm font-medium">
                            {new Date(venta.created_at).toLocaleString('es-CO')}
                          </td>
                          <td className="p-3 text-slate-700 text-sm">{venta.cliente_nombre || 'Consumidor Final'}</td>
                          <td className="p-3 font-black text-emerald-600 text-right">${Number(venta.total).toLocaleString()}</td>
                        </tr>
                      ))}
                      {data.ultimas_ventas.length === 0 && (
                        <tr><td colSpan={4} className="py-8 text-center text-slate-500 font-medium">No hay ventas registradas en este periodo.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* TOP PRODUCTOS */}
              <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6">
                <div className="flex items-center gap-3 mb-6">
                  <Award className="text-amber-500" size={24} />
                  <h2 className="text-xl font-extrabold text-slate-900">Top 10 Productos</h2>
                </div>

                <div className="space-y-4">
                  {data.top_productos.length === 0 ? (
                    <p className="text-sm text-slate-400 font-medium text-center py-4">No hay datos suficientes.</p>
                  ) : (
                    data.top_productos.map((prod: any, index: number) => {
                      const maxSold = data.top_productos[0].cantidad_vendida;
                      const percent = maxSold > 0 ? (prod.cantidad_vendida / maxSold) * 100 : 0;

                      return (
                        <div key={index} className="relative">
                          <div className="flex justify-between items-end mb-1">
                            <span className="font-bold text-slate-700 text-sm truncate pr-2">{index + 1}. {prod.nombre}</span>
                            <span className="font-black text-slate-900 text-sm">{prod.cantidad_vendida} u.</span>
                          </div>
                          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${percent}%` }} />
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

            </div>
          </div>
        ) : null}
      </div>
    </>
  );
};