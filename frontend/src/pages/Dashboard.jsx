import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, TrendingDown, Package, AlertTriangle, DollarSign, ShoppingBag } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import api from '../api/axios';

function formatMoney(s) {
  return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(s);
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [weeklySales, setWeeklySales] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [recentSales, setRecentSales] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, alertsRes, weeklyRes] = await Promise.all([
          api.get('/dashboard/stats'),
          api.get('/dashboard/alerts'),
          api.get('/dashboard/weekly-sales'),
        ]);
        setStats(statsRes.data);
        setAlerts(alertsRes.data);
        setWeeklySales(weeklyRes.data);
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, []);

  useEffect(() => {
    const loadRecent = async () => {
      try {
        const today = new Date().toISOString().slice(0, 10);
        const { data } = await api.get('/sales/report/daily', { params: { fecha: today } });
        setRecentSales(data.ventas?.slice(0, 5) || []);
      } catch {}
    };
    loadRecent();
  }, []);

  if (!stats) {
    return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-brand-200 border-t-brand-500 rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="flex items-start gap-4">
          <div className="p-2.5 bg-brand-100 rounded-xl"><DollarSign className="w-5 h-5 text-brand-600" /></div>
          <div>
            <p className="text-sm text-neutral-500">Ventas de Hoy</p>
            <p className="text-2xl font-bold text-neutral-800 font-mono">{formatMoney(stats.todaySales)}</p>
            <div className={`flex items-center gap-1 mt-1 text-xs ${stats.pctChange >= 0 ? 'text-brand-600' : 'text-red-500'}`}>
              {stats.pctChange >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              <span>{Math.abs(stats.pctChange)}% vs ayer</span>
            </div>
          </div>
        </Card>
        <Card className="flex items-start gap-4">
          <div className="p-2.5 bg-blue-100 rounded-xl"><Package className="w-5 h-5 text-blue-600" /></div>
          <div>
            <p className="text-sm text-neutral-500">Total Productos</p>
            <p className="text-2xl font-bold text-neutral-800 font-mono">{stats.totalProducts}</p>
            <p className="text-xs text-neutral-400 mt-1">activos en inventario</p>
          </div>
        </Card>
        <Card className="flex items-start gap-4">
          <div className="p-2.5 bg-amber-100 rounded-xl"><AlertTriangle className="w-5 h-5 text-amber-600" /></div>
          <div>
            <p className="text-sm text-neutral-500">Stock Critico</p>
            <p className="text-2xl font-bold text-neutral-800 font-mono">{stats.criticalStock}</p>
            <p className="text-xs text-neutral-400 mt-1">necesitan reposicion</p>
          </div>
        </Card>
        <Card className="flex items-start gap-4">
          <div className="p-2.5 bg-teal-100 rounded-xl"><ShoppingBag className="w-5 h-5 text-teal-600" /></div>
          <div>
            <p className="text-sm text-neutral-500">Ventas del Mes</p>
            <p className="text-2xl font-bold text-neutral-800 font-mono">{formatMoney(stats.monthSales)}</p>
            <p className="text-xs text-neutral-400 mt-1">este mes</p>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <h3 className="text-base font-semibold text-neutral-800 mb-4">Ventas de los Ultimos 7 Dias</h3>
          {weeklySales.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={weeklySales}>
                <XAxis dataKey="fecha" tick={{ fontSize: 12 }} tickFormatter={(d) => new Date(d).toLocaleDateString('es-PE', { weekday: 'short', day: 'numeric' })} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `S/${v}`} />
                <Tooltip formatter={(v) => formatMoney(v)} labelFormatter={(l) => new Date(l).toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric' })} />
                <Bar dataKey="total" fill="#34916a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-neutral-400 text-center py-10">Sin datos de ventas</p>
          )}
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-neutral-800">Alertas de Stock</h3>
            <button onClick={() => navigate('/inventory')} className="text-xs text-brand-600 hover:text-brand-700">Ver todas</button>
          </div>
          <div className="space-y-3">
            {alerts.length === 0 ? (
              <p className="text-sm text-neutral-400 text-center py-4">Sin alertas</p>
            ) : (
              alerts.slice(0, 5).map((alert) => (
                <div key={alert.id} className="flex items-start gap-2">
                  <span className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${alert.tipo === 'agotado' ? 'bg-red-500' : 'bg-amber-500'}`} />
                  <div>
                    <p className="text-sm font-medium text-neutral-700">{alert.producto}</p>
                    <p className="text-xs text-neutral-500">{alert.mensaje}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      <Card>
        <h3 className="text-base font-semibold text-neutral-800 mb-4">Ultimas Ventas del Dia</h3>
        <div className="w-full overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">N° Boleta</th>
                <th className="table-header">Hora</th>
                <th className="table-header">Cajero</th>
                <th className="table-header">Total</th>
                <th className="table-header">Metodo</th>
              </tr>
            </thead>
            <tbody>
              {recentSales.length === 0 ? (
                <tr><td colSpan={5} className="table-cell text-center text-neutral-400">Sin ventas hoy</td></tr>
              ) : (
                recentSales.map((v) => (
                  <tr key={v.id}>
                    <td className="table-cell font-mono text-xs">{v.numero_boleta}</td>
                    <td className="table-cell text-xs">{new Date(v.created_at).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}</td>
                    <td className="table-cell">{v.cajero}</td>
                    <td className="table-cell font-mono font-medium">{formatMoney(v.total)}</td>
                    <td className="table-cell capitalize text-xs">{v.metodo_pago}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
