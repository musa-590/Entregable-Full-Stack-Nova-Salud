import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import Card from '../../components/ui/Card';
import api from '../../api/axios';

function formatMoney(s) {
  return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(s);
}

export default function ReportsPage() {
  const [fechaDesde, setFechaDesde] = useState('');
  const [fechaHasta, setFechaHasta] = useState('');
  const [ventas, setVentas] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [criticalStock, setCriticalStock] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [top, stock] = await Promise.all([
        api.get('/dashboard/top-products', { params: { days: 30 } }),
        api.get('/products/alerts/low-stock'),
      ]);
      setTopProducts(top.data);
      setCriticalStock(stock.data);
    } catch {}
  };

  const loadVentas = async () => {
    if (!fechaDesde || !fechaHasta) return;
    try {
      const { data } = await api.get('/sales', { params: { fechaDesde, fechaHasta } });
      setVentas(data.filter((v) => v.estado === 'completada'));
    } catch {}
  };

  useEffect(() => {
    if (fechaDesde && fechaHasta) loadVentas();
  }, [fechaDesde, fechaHasta]);

  const chartData = ventas.map((v) => ({
    fecha: new Date(v.created_at).toLocaleDateString('es-PE', { day: 'numeric', month: 'short' }),
    total: parseFloat(v.total),
    num: 1,
  }));

  const dailyData = chartData.reduce((acc, d) => {
    const day = acc.find((a) => a.fecha === d.fecha);
    if (day) { day.total += d.total; day.num += 1; }
    else acc.push({ ...d });
    return acc;
  }, []);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h3 className="text-base font-semibold text-neutral-800 mb-4">Ventas por Rango de Fechas</h3>
          <div className="flex gap-3 mb-4">
            <input type="date" className="input-field w-40" value={fechaDesde} onChange={(e) => setFechaDesde(e.target.value)} />
            <input type="date" className="input-field w-40" value={fechaHasta} onChange={(e) => setFechaHasta(e.target.value)} />
          </div>
          {dailyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={dailyData}>
                <XAxis dataKey="fecha" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `S/${v}`} />
                <Tooltip formatter={(v) => formatMoney(v)} />
                <Line type="monotone" dataKey="total" stroke="#34916a" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-neutral-400 text-center py-10">Seleccione un rango de fechas</p>
          )}
        </Card>

        <Card>
          <h3 className="text-base font-semibold text-neutral-800 mb-4">Productos Mas Vendidos (30 dias)</h3>
          {topProducts.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={topProducts} layout="vertical">
                <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => `${v} und`} />
                <YAxis type="category" dataKey="nombre" tick={{ fontSize: 11 }} width={120} />
                <Tooltip formatter={(v) => [`${v} unidades`, 'Vendidos']} />
                <Bar dataKey="total_vendido" fill="#34916a" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-neutral-400 text-center py-10">Sin datos disponibles</p>
          )}
        </Card>
      </div>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-neutral-800">Reporte de Stock Critico</h3>
          <button onClick={() => {
            const csv = ['SKU,Nombre,Stock,Stock Min,Categoria'].concat(
              criticalStock.map((p) => `${p.codigo_sku},${p.nombre},${p.stock_actual},${p.stock_minimo},${p.categoria || ''}`)
            ).join('\n');
            const blob = new Blob([csv], { type: 'text/csv' });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = 'stock-critico.csv';
            a.click();
          }} className="btn-secondary text-xs">
            <Download className="w-4 h-4" /> Exportar CSV
          </button>
        </div>
        <div className="w-full overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">SKU</th>
                <th className="table-header">Producto</th>
                <th className="table-header">Stock Actual</th>
                <th className="table-header">Stock Minimo</th>
                <th className="table-header">Categoria</th>
              </tr>
            </thead>
            <tbody>
              {criticalStock.length === 0 ? (
                <tr><td colSpan={5} className="table-cell text-center text-neutral-400">Sin productos en stock critico</td></tr>
              ) : (
                criticalStock.map((p) => (
                  <tr key={p.id} className={p.stock_actual === 0 ? 'bg-red-50' : 'bg-amber-50'}>
                    <td className="table-cell font-mono text-xs">{p.codigo_sku}</td>
                    <td className="table-cell font-medium">{p.nombre}</td>
                    <td className="table-cell font-mono font-medium text-red-600">{p.stock_actual}</td>
                    <td className="table-cell font-mono text-sm">{p.stock_minimo}</td>
                    <td className="table-cell text-sm">{p.categoria || '-'}</td>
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
