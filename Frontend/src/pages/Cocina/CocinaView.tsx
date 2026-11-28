import { useEffect, useState, useCallback } from 'react';
import { ChefHat, CheckCircle2, Clock, Flame, User, AlertOctagon } from 'lucide-react';
import clsx from 'clsx';
import api from '../../services/api';

export const CocinaView = () => {
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPedidos = useCallback(async () => {
    try {
      const res = await api.get('/cocina/pedidos');
      setTickets(res.data.data || []);
    } catch (error) { console.error('Error fetching pedidos cocina:', error); } 
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    fetchPedidos();
    const interval = setInterval(fetchPedidos, 5000);
    return () => clearInterval(interval);
  }, [fetchPedidos]);

  const cambiarEstado = async (itemId: string, nuevoEstado: string) => {
    const newTickets = tickets.map(ticket => ({
      ...ticket,
      items: ticket.items.map((i: any) => i.item_id === itemId ? { ...i, estado: nuevoEstado } : i)
    }));
    setTickets(newTickets);
    try {
      await api.patch(`/cocina/items/${itemId}/estado`, { estado: nuevoEstado });
      fetchPedidos();
    } catch (error) { fetchPedidos(); }
  };

  if (loading) return <div className="p-8 text-center font-bold text-slate-500">Conectando con la cocina...</div>;

  return (
    <>
      {/* MAGIA CSS: Barra de desplazamiento gruesa y táctil para la cocina */}
      <style>
        {`
          .kitchen-scrollbar::-webkit-scrollbar {
            width: 12px;
          }
          .kitchen-scrollbar::-webkit-scrollbar-track {
            background: rgba(0, 0, 0, 0.2); 
            border-radius: 10px;
          }
          .kitchen-scrollbar::-webkit-scrollbar-thumb {
            background: rgba(255, 255, 255, 0.3); 
            border-radius: 10px;
          }
          .kitchen-scrollbar::-webkit-scrollbar-thumb:hover {
            background: rgba(255, 255, 255, 0.5); 
          }
        `}
      </style>

      <div className="p-4 md:p-8 h-full max-h-screen flex flex-col bg-slate-900 overflow-hidden">
        <header className="mb-6 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-4">
            <div className="bg-amber-500 text-white p-3 rounded-2xl"><ChefHat size={32} /></div>
            <div>
              <h1 className="text-3xl font-black text-white tracking-tight">Comandas de Cocina</h1>
              <p className="text-slate-400">Actualización en tiempo real</p>
            </div>
          </div>
        </header>

        {/* CONTENEDOR PRINCIPAL: Asegura que respete la altura de la pantalla */}
        <div className="flex-1 h-full overflow-x-auto overflow-y-hidden pb-4 flex gap-6 items-start snap-x">
          {tickets.length === 0 ? (
            <div className="w-full h-full flex flex-col items-center justify-center text-slate-600">
              <CheckCircle2 size={64} className="mb-4 opacity-50" />
              <h2 className="text-2xl font-bold">¡Cocina despejada!</h2>
            </div>
          ) : (
            tickets.map(ticket => {
              const minutosEspera = Math.floor((new Date().getTime() - new Date(ticket.fecha_pedido).getTime()) / 60000);
              const isCritical = minutosEspera >= 25;
              const isDelayed = minutosEspera >= 15;

              const itemsVisibles = ticket.items.filter((i: any) => i.estado !== 'entregado');
              if (itemsVisibles.length === 0) return null;

              return (
                <div key={ticket.cuenta_id} className={clsx(
                  "min-w-[320px] max-w-[350px] max-h-full bg-slate-800 rounded-3xl border flex flex-col overflow-hidden shrink-0 snap-start shadow-2xl",
                  isCritical ? "border-rose-500" : isDelayed ? "border-amber-500" : "border-slate-700"
                )}>
                  
                  {/* Cabecera Ticket */}
                  <div className={clsx("p-4 flex flex-col gap-2 text-white shrink-0", isCritical ? "bg-rose-600" : isDelayed ? "bg-amber-600" : "bg-slate-700")}>
                    <div className="flex justify-between items-center">
                      <h3 className="font-black text-2xl truncate">{ticket.mesa_nombre}</h3>
                      <div className="flex items-center gap-1.5 font-bold bg-black/20 px-3 py-1 rounded-lg">
                        {isCritical ? <Flame size={18}/> : <Clock size={18}/>} {minutosEspera} min
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm bg-black/10 px-2 py-1 rounded-lg w-fit">
                      <User size={14} /> <span>{ticket.mesero_nombre || 'Sistema'}</span>
                    </div>
                  </div>

                  {/* Platos (CORRECCIÓN: kitchen-scrollbar añadida para navegar el ticket largo) */}
                  <div className="p-4 flex-1 overflow-y-auto kitchen-scrollbar space-y-3 bg-slate-800">
                    {itemsVisibles.map((item: any) => {
                      const isCancelled = item.estado === 'cancelado';
                      const notasArray = item.notas ? item.notas.split(',').map((n: string) => n.trim()) : [];

                      return (
                        <div key={item.item_id} className={clsx(
                          "p-4 rounded-2xl border-2 flex flex-col gap-3",
                          isCancelled ? "bg-rose-950/50 border-rose-500/50" : "bg-slate-700/50 border-slate-600"
                        )}>
                          <div>
                            <div className="flex gap-3 items-start">
                              <span className={clsx("font-black text-xl px-3 py-1 rounded-lg shrink-0", isCancelled ? "bg-rose-900 text-rose-200" : "bg-slate-900 text-white")}>
                                {item.cantidad}
                              </span>
                              <span className={clsx("font-bold text-lg leading-tight", isCancelled ? "text-rose-400 line-through decoration-2" : "text-slate-100")}>
                                {item.producto_nombre}
                              </span>
                            </div>

                            {notasArray.length > 0 && (
                              <ul className={clsx("mt-3 pl-2 space-y-1 text-sm font-medium border-l-2", isCancelled ? "border-rose-700 text-rose-300" : "border-amber-500 text-amber-200")}>
                                {notasArray.map((nota: string, idx: number) => (
                                  <li key={idx} className="flex items-center gap-2">
                                    <span className="w-1 h-1 bg-current rounded-full" /> {nota}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>

                          {isCancelled ? (
                            <div className="mt-2 bg-rose-900/50 p-2 rounded-xl border border-rose-500/30">
                              <p className="text-rose-300 font-bold text-sm text-center flex items-center justify-center gap-2 mb-2">
                                <AlertOctagon size={16} /> ¡PLATO CANCELADO!
                              </p>
                              <button onClick={() => cambiarEstado(item.item_id, 'entregado')} className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-2 rounded-lg text-sm transition-all active:scale-95">
                                Ocultar de pantalla
                              </button>
                            </div>
                          ) : (
                            <button 
                              onClick={() => cambiarEstado(item.item_id, 'entregado')}
                              className="mt-2 w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black py-4 rounded-xl shadow-lg shadow-emerald-900/50 active:scale-95 transition-all"
                            >
                              LISTO ✓
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </>
  );
};