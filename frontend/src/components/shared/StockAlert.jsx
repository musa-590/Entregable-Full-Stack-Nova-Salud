import { useState, useEffect, useRef } from 'react';
import { Bell, RefreshCw } from 'lucide-react';
import api from '../../api/axios';
import { useAlert } from '../../context/AlertContext';
import Modal from '../ui/Modal';

export default function StockAlert() {
  const { setAlertsList, alerts } = useAlert();
  const [open, setOpen] = useState(false);
  const intervalRef = useRef(null);

  const fetchAlerts = async () => {
    try {
      const { data } = await api.get('/dashboard/alerts');
      setAlertsList(data);
    } catch {}
  };

  useEffect(() => {
    fetchAlerts();
    intervalRef.current = setInterval(fetchAlerts, 60000);
    return () => clearInterval(intervalRef.current);
  }, []);

  const markAllRead = async () => {
    for (const a of alerts) {
      try { await api.patch(`/dashboard/alerts/${a.id}/read`); } catch {}
    }
    fetchAlerts();
  };

  const unreadCount = alerts.filter((a) => !a.leida).length;

  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className="relative p-2 text-neutral-500 hover:text-neutral-700 hover:bg-neutral-100 rounded-lg transition-colors">
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 w-80 bg-white rounded-xl shadow-lg border border-neutral-200 z-50">
          <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-200">
            <h3 className="text-sm font-semibold text-neutral-800">Alertas de Stock</h3>
            <button onClick={markAllRead} className="text-xs text-brand-600 hover:text-brand-700 flex items-center gap-1">
              <RefreshCw className="w-3 h-3" /> Marcar leidas
            </button>
          </div>
          <div className="max-h-64 overflow-y-auto">
            {alerts.length === 0 ? (
              <p className="px-4 py-6 text-sm text-neutral-400 text-center">Sin alertas</p>
            ) : (
              alerts.map((alert) => (
                <div key={alert.id} className="px-4 py-3 border-b border-neutral-100 last:border-0">
                  <div className="flex items-start gap-2">
                    <span className={`mt-0.5 w-2 h-2 rounded-full flex-shrink-0 ${alert.tipo === 'agotado' ? 'bg-red-500' : 'bg-amber-500'}`} />
                    <div>
                      <p className="text-sm font-medium text-neutral-800">{alert.producto}</p>
                      <p className="text-xs text-neutral-500">{alert.mensaje}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
