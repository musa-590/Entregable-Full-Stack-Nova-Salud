import { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Search } from 'lucide-react';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Alert from '../../components/ui/Alert';
import api from '../../api/axios';

function getStockBadge(actual, minimo) {
  if (actual === 0) return { label: 'Agotado', class: 'critical' };
  if (actual <= minimo) return { label: 'Stock Bajo', class: 'low' };
  return { label: 'Disponible', class: 'ok' };
}

export default function InventoryPage() {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    codigo_sku: '', nombre: '', descripcion: '', categoria_id: '', proveedor_id: '',
    precio_compra: '', precio_venta: '', stock_actual: '', stock_minimo: '10',
    unidad_medida: 'unidad', requiere_receta: false, fecha_vencimiento: '', ubicacion_estante: '',
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/products', { params: { buscar: search, categoria: categoriaFiltro, page } });
      setProductos(data.productos);
      setTotal(data.total);
    } catch (err) { console.error(err); }
    setLoading(false);
  }, [search, categoriaFiltro, page]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategorias(data)).catch(console.error);
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ codigo_sku: '', nombre: '', descripcion: '', categoria_id: '', proveedor_id: '', precio_compra: '', precio_venta: '', stock_actual: '', stock_minimo: '10', unidad_medida: 'unidad', requiere_receta: false, fecha_vencimiento: '', ubicacion_estante: '' });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({ ...p, precio_compra: p.precio_compra || '', precio_venta: p.precio_venta || '', stock_actual: p.stock_actual || '', stock_minimo: p.stock_minimo || '10', requiere_receta: !!p.requiere_receta });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/products/${editing.id}`, form);
      } else {
        await api.post('/products', form);
      }
      setModalOpen(false);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Error al guardar');
    }
  };

  const handleSearch = (val) => { setSearch(val); setPage(1); };

  const columns = [
    { key: 'codigo_sku', label: 'SKU' },
    { key: 'nombre', label: 'Producto' },
    { key: 'categoria', label: 'Categoria' },
    { key: 'stock', label: 'Stock' },
    { key: 'precio', label: 'P.Venta' },
    { key: 'vencimiento', label: 'Vencimiento' },
    { key: 'estado', label: 'Estado' },
    { key: 'acciones', label: 'Acciones' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input placeholder="Buscar por nombre o SKU..." className="input-field pl-10 w-64" value={search} onChange={(e) => handleSearch(e.target.value)} />
          </div>
          <select className="input-field w-48" value={categoriaFiltro} onChange={(e) => { setCategoriaFiltro(e.target.value); setPage(1); }}>
            <option value="">Todas las categorias</option>
            {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
        </div>
        <Button onClick={openCreate}><Plus className="w-4 h-4" />Agregar Producto</Button>
      </div>

      <Table
        columns={columns}
        data={productos}
        renderRow={(p) => {
          const badge = getStockBadge(p.stock_actual, p.stock_minimo);
          return (
            <tr key={p.id} className={p.stock_actual === 0 ? 'bg-red-50' : p.stock_actual <= p.stock_minimo ? 'bg-amber-50' : ''}>
              <td className="table-cell font-mono text-xs">{p.codigo_sku}</td>
              <td className="table-cell">
                <span className="font-medium">{p.nombre}</span>
                {p.requiere_receta && <span className="ml-2 text-xs bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded">RX</span>}
              </td>
              <td className="table-cell text-sm">{p.categoria || '-'}</td>
              <td className="table-cell font-mono text-sm">{p.stock_actual} <span className="text-neutral-400">/ {p.stock_minimo}</span></td>
              <td className="table-cell font-mono text-sm">S/ {parseFloat(p.precio_venta || 0).toFixed(2)}</td>
              <td className="table-cell text-xs">{p.fecha_vencimiento ? new Date(p.fecha_vencimiento).toLocaleDateString('es-PE') : '-'}</td>
              <td className="table-cell"><Badge variant={badge.class}>{badge.label}</Badge></td>
              <td className="table-cell">
                <button onClick={() => openEdit(p)} className="p-1.5 text-neutral-400 hover:text-brand-600 hover:bg-brand-50 rounded-md transition-colors"><Pencil className="w-4 h-4" /></button>
              </td>
            </tr>
          );
        }}
      />

      <div className="flex items-center justify-between">
        <p className="text-sm text-neutral-500">Mostrando {productos.length} de {total}</p>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>Anterior</Button>
          <Button variant="secondary" onClick={() => setPage((p) => p + 1)} disabled={productos.length < 20}>Siguiente</Button>
        </div>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Editar Producto' : 'Nuevo Producto'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Codigo SKU" value={form.codigo_sku} onChange={(e) => setForm({ ...form, codigo_sku: e.target.value })} required />
            <Input label="Nombre" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required />
          </div>
          <Input label="Descripcion" value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-neutral-700">Categoria</label>
              <select className="input-field" value={form.categoria_id} onChange={(e) => setForm({ ...form, categoria_id: e.target.value })}>
                <option value="">Sin categoria</option>
                {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
              </select>
            </div>
            <Input label="Unidad de Medida" value={form.unidad_medida} onChange={(e) => setForm({ ...form, unidad_medida: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Precio Compra (S/)" type="number" step="0.01" value={form.precio_compra} onChange={(e) => setForm({ ...form, precio_compra: e.target.value })} />
            <Input label="Precio Venta (S/)" type="number" step="0.01" value={form.precio_venta} onChange={(e) => setForm({ ...form, precio_venta: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Stock Actual" type="number" value={form.stock_actual} onChange={(e) => setForm({ ...form, stock_actual: e.target.value })} />
            <Input label="Stock Minimo" type="number" value={form.stock_minimo} onChange={(e) => setForm({ ...form, stock_minimo: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Fecha Vencimiento" type="date" value={form.fecha_vencimiento} onChange={(e) => setForm({ ...form, fecha_vencimiento: e.target.value })} />
            <Input label="Ubicacion (Estante)" value={form.ubicacion_estante} onChange={(e) => setForm({ ...form, ubicacion_estante: e.target.value })} />
          </div>
          <label className="flex items-center gap-2 text-sm text-neutral-700">
            <input type="checkbox" checked={form.requiere_receta} onChange={(e) => setForm({ ...form, requiere_receta: e.target.checked })} className="w-4 h-4 accent-brand-500" />
            Requiere receta medica
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button type="submit">{editing ? 'Guardar Cambios' : 'Crear Producto'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
