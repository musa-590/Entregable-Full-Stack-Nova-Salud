import { useEffect, useState } from 'react';
import { Eye, XCircle } from 'lucide-react';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

function formatMoney(s) {
  return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(s);
}

export default function SalesPage() {
  const { isAdmin } = useAuth();
  const [ventas, setVentas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filtros, setFiltros] = useState({ fechaDesde: '', fechaHasta: '', metodo: '', estado: '' });
  const [detalle, setDetalle] = useState(null);
  const [cancelLoading, setCancelLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/sales', { params: filtros });
      setVentas(data);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, [filtros]);

  const verDetalle = async (id) => {
    try {
      const { data } = await api.get(`/sales/${id}`);
      setDetalle(data);
    } catch {}
  };

  const anularVenta = async (id) => {
    if (!confirm('Esta seguro de anular esta venta?')) return;
    setCancelLoading(true);
    try {
      await api.put(`/sales/${id}/cancel`);
      setDetalle(null);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Error al anular');
    }
    setCancelLoading(false);
  };

  const columns = [
    { key: 'numero_boleta', label: 'N° Boleta' },
    { key: 'fecha', label: 'Fecha' },
    { key: 'cajero', label: 'Cajero' },
    { key: 'cliente', label: 'Cliente' },
    { key: 'total', label: 'Total' },
    { key: 'metodo', label: 'Metodo' },
    { key: 'estado', label: 'Estado' },
    { key: 'acciones', label: 'Acciones' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <input type="date" className="input-field w-40" value={filtros.fechaDesde} onChange={(e) => setFiltros({ ...filtros, fechaDesde: e.target.value })} />
        <input type="date" className="input-field w-40" value={filtros.fechaHasta} onChange={(e) => setFiltros({ ...filtros, fechaHasta: e.target.value })} />
        <select className="input-field w-36" value={filtros.metodo} onChange={(e) => setFiltros({ ...filtros, metodo: e.target.value })}>
          <option value="">Todos</option>
          <option value="efectivo">Efectivo</option>
          <option value="yape">Yape</option>
          <option value="plin">Plin</option>
          <option value="tarjeta">Tarjeta</option>
        </select>
        <select className="input-field w-36" value={filtros.estado} onChange={(e) => setFiltros({ ...filtros, estado: e.target.value })}>
          <option value="">Todos</option>
          <option value="completada">Completada</option>
          <option value="anulada">Anulada</option>
        </select>
      </div>

      <Table
        columns={columns}
        data={ventas}
        renderRow={(v) => (
          <tr key={v.id}>
            <td className="table-cell font-mono text-xs">{v.numero_boleta}</td>
            <td className="table-cell text-xs">{new Date(v.created_at).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
            <td className="table-cell text-sm">{v.cajero}</td>
            <td className="table-cell text-sm">{v.cliente || '-'}</td>
            <td className="table-cell font-mono font-medium">{formatMoney(v.total)}</td>
            <td className="table-cell capitalize text-xs">{v.metodo_pago}</td>
            <td className="table-cell">
              <Badge variant={v.estado === 'completada' ? 'ok' : 'expired'}>{v.estado}</Badge>
            </td>
            <td className="table-cell">
              <div className="flex gap-1">
                <button onClick={() => verDetalle(v.id)} className="p-1.5 text-neutral-400 hover:text-brand-600 hover:bg-brand-50 rounded-md transition-colors"><Eye className="w-4 h-4" /></button>
                {isAdmin && v.estado === 'completada' && (
                  <button onClick={() => anularVenta(v.id)} className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"><XCircle className="w-4 h-4" /></button>
                )}
              </div>
            </td>
          </tr>
        )}
      />

      <Modal isOpen={!!detalle} onClose={() => setDetalle(null)} title={`Venta ${detalle?.numero_boleta || ''}`} size="lg">
        {detalle && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-neutral-500">Fecha:</span> <span className="font-medium">{new Date(detalle.created_at).toLocaleString('es-PE')}</span></div>
              <div><span className="text-neutral-500">Cajero:</span> <span className="font-medium">{detalle.cajero}</span></div>
              <div><span className="text-neutral-500">Cliente:</span> <span className="font-medium">{detalle.cliente || 'Sin registrar'}</span></div>
              <div><span className="text-neutral-500">Metodo:</span> <span className="font-medium capitalize">{detalle.metodo_pago}</span></div>
            </div>
            <div className="border-t border-neutral-200 pt-4">
              <h4 className="text-sm font-semibold text-neutral-700 mb-2">Productos</h4>
              <div className="space-y-2">
                {detalle.detalles?.map((d) => (
                  <div key={d.id} className="flex items-center justify-between text-sm py-2 border-b border-neutral-100 last:border-0">
                    <div>
                      <p className="font-medium">{d.producto}</p>
                      <p className="text-xs text-neutral-400">{d.cantidad} x S/ {parseFloat(d.precio_unitario).toFixed(2)}</p>
                    </div>
                    <p className="font-mono font-medium">S/ {parseFloat(d.subtotal).toFixed(2)}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="border-t border-neutral-200 pt-3 space-y-1 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span className="font-mono">S/ {parseFloat(detalle.subtotal).toFixed(2)}</span></div>
              <div className="flex justify-between"><span>Descuento</span><span className="font-mono">S/ {parseFloat(detalle.descuento).toFixed(2)}</span></div>
              <div className="flex justify-between font-bold text-base"><span>Total</span><span className="font-mono text-brand-600">S/ {parseFloat(detalle.total).toFixed(2)}</span></div>
            </div>
            {isAdmin && detalle.estado === 'completada' && (
              <Button variant="danger" onClick={() => anularVenta(detalle.id)} className="w-full justify-center mt-2" disabled={cancelLoading}>
                <XCircle className="w-4 h-4" /> Anular Venta
              </Button>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
