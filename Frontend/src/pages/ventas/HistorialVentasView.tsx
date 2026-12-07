import { useState, useEffect } from 'react';
import { Search, Receipt, ArrowRightLeft, ShieldAlert, AlertTriangle, X } from 'lucide-react';
import api from '../../services/api';

export const HistorialVentasView = () => {
  const [ventas, setVentas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const [modalSwapOpen, setModalSwapOpen] = useState(false);
  const [modalAnularOpen, setModalAnularOpen] = useState(false);
  const [ventaSeleccionada, setVentaSeleccionada] = useState<any>(null);

  const [adminPassword, setAdminPassword] = useState('');
  const [motivoAnulacion, setMotivoAnulacion] = useState('');

  const fetchVentas = async () => {
    setLoading(true);
    try {
      const res = await api.get('/ventas/del-dia');
      setVentas(res.data.data || []);
    } catch (error) { console.error('Error fetching ventas', error); } 
    finally { setLoading(false); }
  };

  useEffect(() => { fetchVentas(); }, []);

  const formatCurrency = (val: number) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(val);

  const handleSwapPagoEspecifico = async (pagoId: string, nuevoMetodo: string) => {
    try {
      await api.patch(`/ventas/${ventaSeleccionada.id}/pago`, { pago_id: pagoId, nuevo_metodo: nuevoMetodo });
      alert('✅ Método de pago actualizado correctamente en caja.');
      fetchVentas(); 
      
      const nuevaVenta = { ...ventaSeleccionada };
      nuevaVenta.pagos = nuevaVenta.pagos.map((p: any) => p.id === pagoId ? { ...p, metodo_pago: nuevoMetodo } : p);
      setVentaSeleccionada(nuevaVenta);
    } catch (error: any) {
      alert(`Error al actualizar pago: ${error.response?.data?.message || error.message}`);
    }
  };

  const handleAnularVenta = async () => {
    if (!adminPassword) return alert('La clave de autorización es obligatoria');
    if (!motivoAnulacion) return alert('Debe especificar un motivo para auditoría');
    
    try {
      await api.post(`/ventas/${ventaSeleccionada.id}/anular`, { password: adminPassword, motivo: motivoAnulacion });
      alert('🚨 Venta anulada exitosamente. El inventario y la caja han sido reversados.');
      setModalAnularOpen(false);
      setAdminPassword('');
      setMotivoAnulacion('');
      fetchVentas();
    } catch (error: any) {
      console.error("Fallo Anulación:", error.response);
      alert(`ERROR AL ANULAR: ${error.response?.data?.message || 'Fallo de conexión interno'}`);
    }
  };

  const ventasFiltradas = ventas.filter(v => {
    const facturaStr = String(v.numero_factura || '').toLowerCase();
    const cajeroStr = String(v.cajero_nombre || '').toLowerCase();
    const search = searchTerm.toLowerCase();
    return facturaStr.includes(search) || cajeroStr.includes(search);
  });

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto h-full overflow-y-auto w-full">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight flex items-center gap-3">
            <Receipt className="text-indigo-600" size={32} /> Historial de Ventas (Hoy)
          </h1>
          <p className="text-slate-500 font-medium mt-1">Corrección de errores y auditoría de caja.</p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input type="text" placeholder="Buscar factura o cajero..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-12 pr-4 py-3 bg-white border-2 border-slate-200 rounded-2xl font-medium outline-none focus:border-indigo-500 transition-colors" />
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        {loading ? <div className="p-12 text-center text-slate-500 font-bold">Cargando ventas del día...</div> : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="p-4 font-bold text-slate-600">Factura</th>
                  <th className="p-4 font-bold text-slate-600">Fecha y Hora</th>
                  <th className="p-4 font-bold text-slate-600">Desglose de Pagos</th>
                  <th className="p-4 font-bold text-slate-600">Total</th>
                  <th className="p-4 font-bold text-slate-600 text-right">Acciones de Rescate</th>
                </tr>
              </thead>
              <tbody>
                {ventasFiltradas.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-slate-500">No se encontraron ventas.</td></tr>}
                {ventasFiltradas.map(v => (
                  <tr key={v.id} className={`border-b border-slate-50 transition-colors ${v.anulada ? 'bg-rose-50/50' : 'hover:bg-slate-50'}`}>
                    <td className="p-4">
                      <div className="font-black text-slate-800">#{v.numero_factura}</div>
                      <div className="text-sm text-slate-500">{v.cajero_nombre}</div>
                      {v.anulada && <span className="inline-block mt-1 bg-rose-100 text-rose-700 px-2 py-0.5 rounded-md text-xs font-bold">ANULADA</span>}
                    </td>
                    <td className="p-4 text-slate-600 font-medium">{new Date(v.created_at).toLocaleTimeString('es-CO')}</td>
                    <td className="p-4">
                      <div className="space-y-1">
                        {v.pagos?.map((pago: any) => (
                          <div key={pago.id} className="text-xs font-bold uppercase text-slate-600 bg-slate-100 px-2 py-1 rounded-md inline-block mr-2 mb-1">
                            {pago.metodo_pago.replace('_', ' ')}: <span className="text-slate-800">{formatCurrency(pago.monto)}</span>
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="p-4 font-black font-mono text-lg text-slate-800">{formatCurrency(Number(v.total))}</td>
                    <td className="p-4 text-right">
                      {!v.anulada && (
                        <div className="flex justify-end gap-2">
                          <button onClick={() => { setVentaSeleccionada(v); setModalSwapOpen(true); }} className="flex items-center gap-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-3 py-2 rounded-xl font-bold text-sm transition-colors">
                            <ArrowRightLeft size={16} /> Swap Pago
                          </button>
                          <button onClick={() => { setVentaSeleccionada(v); setModalAnularOpen(true); }} className="flex items-center gap-2 bg-rose-50 hover:bg-rose-100 text-rose-700 px-3 py-2 rounded-xl font-bold text-sm transition-colors">
                            <ShieldAlert size={16} /> Anular
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalSwapOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-slate-800 flex items-center gap-2"><ArrowRightLeft className="text-indigo-600" /> Corregir Pagos</h3>
              <button onClick={() => setModalSwapOpen(false)} className="p-2 bg-slate-100 hover:bg-slate-200 rounded-full"><X size={20}/></button>
            </div>
            <p className="text-slate-500 text-sm mb-6">Modifique el método de pago de las fracciones cobradas en la factura <strong>#{ventaSeleccionada?.numero_factura}</strong>.</p>
            
            <div className="space-y-4 mb-6">
              {ventaSeleccionada?.pagos?.map((pago: any) => (
                <div key={pago.id} className="flex items-center justify-between bg-slate-50 p-4 border border-slate-200 rounded-2xl gap-4">
                  <div className="font-black text-lg text-slate-800">{formatCurrency(pago.monto)}</div>
                  <div className="flex-1">
                    <select 
                      value={pago.metodo_pago} 
                      onChange={(e) => handleSwapPagoEspecifico(pago.id, e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold outline-none focus:border-indigo-500"
                    >
                      <option value="efectivo">Efectivo</option>
                      <option value="tarjeta_debito">Tarjeta Débito</option>
                      <option value="tarjeta_credito">Tarjeta Crédito</option>
                      <option value="nequi">Nequi</option>
                      <option value="daviplata">Daviplata</option>
                      <option value="transferencia">Transferencia Bancaria</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>

            <button onClick={() => setModalSwapOpen(false)} className="w-full bg-slate-800 hover:bg-slate-700 text-white p-4 rounded-xl font-bold">Cerrar Ventana</button>
          </div>
        </div>
      )}

      {modalAnularOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden border-2 border-rose-500">
            <div className="bg-rose-50 p-6 border-b border-rose-100 flex items-start gap-4">
              <div className="bg-rose-100 text-rose-600 p-3 rounded-full shrink-0"><AlertTriangle size={32} /></div>
              <div>
                <h3 className="text-xl font-black text-rose-700">Anulación de Venta</h3>
                <p className="text-rose-600/80 text-sm mt-1">Esta acción es irreversible y afectará el cuadro de caja actual, además de reintegrar los insumos al inventario.</p>
              </div>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Motivo de la anulación:</label>
                <input type="text" value={motivoAnulacion} onChange={(e) => setMotivoAnulacion(e.target.value)} placeholder="Ej: Cliente canceló, cobro doble..." className="w-full p-3 border-2 border-slate-200 rounded-xl font-medium outline-none focus:border-rose-500" />
              </div>
              
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Clave de Administrador:</label>
                <input type="password" value={adminPassword} onChange={(e) => setAdminPassword(e.target.value)} placeholder="Solicita al Manager su clave" className="w-full p-3 border-2 border-slate-200 rounded-xl font-mono tracking-widest outline-none focus:border-rose-500" />
              </div>

              <div className="pt-4 flex gap-3">
                <button onClick={() => setModalAnularOpen(false)} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 p-4 rounded-xl font-bold">Cancelar</button>
                <button onClick={handleAnularVenta} className="flex-1 bg-rose-600 hover:bg-rose-700 text-white p-4 rounded-xl font-bold shadow-lg shadow-rose-600/20">CONFIRMAR ANULACIÓN</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};