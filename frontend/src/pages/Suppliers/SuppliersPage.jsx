import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import api from '../../api/axios';

export default function SuppliersPage() {
  const [proveedores, setProveedores] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ nombre: '', ruc: '', telefono: '', email: '', direccion: '', contacto_nombre: '' });
  const [search, setSearch] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/suppliers', { params: { buscar: search } });
      setProveedores(data);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, [search]);

  const openCreate = () => {
    setEditing(null);
    setForm({ nombre: '', ruc: '', telefono: '', email: '', direccion: '', contacto_nombre: '' });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({ ...p });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.ruc && form.ruc.length !== 11) {
      alert('El RUC debe tener 11 digitos');
      return;
    }
    try {
      if (editing) {
        await api.put(`/suppliers/${editing.id}`, form);
      } else {
        await api.post('/suppliers', form);
      }
      setModalOpen(false);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Error al guardar');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Esta seguro de desactivar este proveedor?')) return;
    try { await api.delete(`/suppliers/${id}`); load(); } catch {}
  };

  const columns = [
    { key: 'nombre', label: 'Nombre' },
    { key: 'ruc', label: 'RUC' },
    { key: 'contacto', label: 'Contacto' },
    { key: 'telefono', label: 'Telefono' },
    { key: 'email', label: 'Email' },
    { key: 'estado', label: 'Estado' },
    { key: 'acciones', label: 'Acciones' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <input placeholder="Buscar proveedor..." className="input-field w-64" value={search} onChange={(e) => setSearch(e.target.value)} />
        <Button onClick={openCreate}><Plus className="w-4 h-4" />Agregar Proveedor</Button>
      </div>

      <Table
        columns={columns}
        data={proveedores}
        renderRow={(p) => (
          <tr key={p.id}>
            <td className="table-cell font-medium">{p.nombre}</td>
            <td className="table-cell font-mono text-sm">{p.ruc || '-'}</td>
            <td className="table-cell text-sm">{p.contacto_nombre || '-'}</td>
            <td className="table-cell text-sm">{p.telefono || '-'}</td>
            <td className="table-cell text-sm">{p.email || '-'}</td>
            <td className="table-cell"><Badge variant={p.activo !== false ? 'ok' : 'expired'}>{p.activo !== false ? 'Activo' : 'Inactivo'}</Badge></td>
            <td className="table-cell">
              <div className="flex gap-1">
                <button onClick={() => openEdit(p)} className="p-1.5 text-neutral-400 hover:text-brand-600 hover:bg-brand-50 rounded-md"><Pencil className="w-4 h-4" /></button>
                <button onClick={() => handleDelete(p.id)} className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-md"><Trash2 className="w-4 h-4" /></button>
              </div>
            </td>
          </tr>
        )}
      />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Editar Proveedor' : 'Nuevo Proveedor'} size="md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Nombre / Razon Social" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required />
          <Input label="RUC (11 digitos)" value={form.ruc} onChange={(e) => setForm({ ...form, ruc: e.target.value })} />
          <Input label="Nombre de Contacto" value={form.contacto_nombre} onChange={(e) => setForm({ ...form, contacto_nombre: e.target.value })} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Telefono" value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} />
            <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <Input label="Direccion" value={form.direccion} onChange={(e) => setForm({ ...form, direccion: e.target.value })} />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button type="submit">{editing ? 'Guardar' : 'Crear'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
