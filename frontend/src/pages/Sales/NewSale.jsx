import { useState, useEffect, useRef } from 'react';
import { Search, Trash2, ShoppingCart, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Alert from '../../components/ui/Alert';
import api from '../../api/axios';

export default function NewSale() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [productos, setProductos] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [metodoPago, setMetodoPago] = useState('efectivo');
  const [observaciones, setObservaciones] = useState('');
  const [loading, setLoading] = useState(false);
  const [resultModal, setResultModal] = useState(null);
  const [recetaWarning, setRecetaWarning] = useState(false);
  const searchRef = useRef(null);
  const searchTimeout = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchResults([]);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = (val) => {
    setSearchQuery(val);
    if (!val.trim()) { setSearchResults([]); return; }
    clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(async () => {
      setSearchLoading(true);
      try {
        const { data } = await api.get('/products/search', { params: { q: val } });
        setSearchResults(data);
      } catch {}
      setSearchLoading(false);
    }, 200);
  };

  const addItem = (producto) => {
    if (producto.stock_actual === 0) return;
    const exists = items.find((i) => i.id === producto.id);
    if (exists) {
      if (exists.cantidad < producto.stock_actual) {
        setItems(items.map((i) => i.id === producto.id ? { ...i, cantidad: i.cantidad + 1, subtotal: (i.cantidad + 1) * i.precio_unitario } : i));
      }
    } else {
      setItems([...items, { ...producto, cantidad: 1, precio_unitario: parseFloat(producto.precio_venta), subtotal: parseFloat(producto.precio_venta) }]);
    }
    setSearchQuery('');
    setSearchResults([]);
    if (producto.requiere_receta) setRecetaWarning(true);
  };

  const updateQty = (id, cantidad) => {
    if (cantidad < 1) return;
    const item = items.find((i) => i.id === id);
    if (cantidad > item.stock_actual) return;
    setItems(items.map((i) => i.id === id ? { ...i, cantidad, subtotal: cantidad * i.precio_unitario } : i));
  };

  const removeItem = (id) => setItems(items.filter((i) => i.id !== id));

  const subtotal = items.reduce((s, i) => s + i.subtotal, 0);
  const descuento = 0;
  const total = subtotal - descuento;

  const handleRegister = async () => {
    if (items.length === 0) return;
    setLoading(true);
    try {
      const { data } = await api.post('/sales', {
        items: items.map((i) => ({ producto_id: i.id, cantidad: i.cantidad })),
        descuento,
        metodo_pago: metodoPago,
        observaciones,
      });
      setResultModal(data);
      setItems([]);
      setRecetaWarning(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Error al registrar venta');
    }
    setLoading(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="card">
        <h2 className="text-lg font-semibold text-neutral-800 mb-4">Buscar Productos</h2>
        <div className="relative mb-4" ref={searchRef}>
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            placeholder="Buscar por nombre o SKU..." className="input-field pl-10"
            value={searchQuery} onChange={(e) => handleSearch(e.target.value)}
          />
          {searchResults.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-lg border border-neutral-200 z-10 max-h-64 overflow-y-auto">
              {searchResults.map((p) => (
                <button key={p.id} onClick={() => addItem(p)}
                  className={`w-full flex items-center justify-between px-4 py-3 hover:bg-brand-50 text-left transition-colors ${p.stock_actual === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}>
                  <div>
                    <p className="text-sm font-medium text-neutral-800">{p.nombre}</p>
                    <p className="text-xs text-neutral-400 font-mono">{p.codigo_sku}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-mono font-medium text-brand-600">S/ {parseFloat(p.precio_venta).toFixed(2)}</p>
                    <p className={`text-xs ${p.stock_actual <= p.stock_minimo ? 'text-amber-600' : 'text-neutral-400'}`}>Stock: {p.stock_actual}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {recetaWarning && (
          <Alert variant="warning" className="mb-4">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span>Uno o mas productos requieren receta medica. Verifique antes de entregar.</span>
          </Alert>
        )}

        <div className="space-y-2">
          {items.length === 0 ? (
            <div className="text-center py-12 text-neutral-400">
              <ShoppingCart className="w-10 h-10 mx-auto mb-2 opacity-40" />
              <p className="text-sm">Agregue productos para comenzar</p>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.id} className="flex items-center gap-3 p-3 bg-neutral-50 rounded-lg">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-neutral-800 truncate">{item.nombre}</p>
                  <p className="text-xs text-neutral-400 font-mono">S/ {parseFloat(item.precio_unitario).toFixed(2)} c/u</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => updateQty(item.id, item.cantidad - 1)} className="w-7 h-7 bg-white border border-neutral-200 rounded text-neutral-600 hover:bg-neutral-100">-</button>
                  <input type="number" min="1" max={item.stock_actual} value={item.cantidad}
                    onChange={(e) => updateQty(item.id, parseInt(e.target.value) || 1)}
                    className="w-14 text-center border border-neutral-300 rounded py-1 text-sm font-mono" />
                  <button onClick={() => updateQty(item.id, item.cantidad + 1)} className="w-7 h-7 bg-white border border-neutral-200 rounded text-neutral-600 hover:bg-neutral-100">+</button>
                </div>
                <p className="text-sm font-mono font-medium w-20 text-right">S/ {item.subtotal.toFixed(2)}</p>
                <button onClick={() => removeItem(item.id)} className="text-neutral-400 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold text-neutral-800 mb-4">Resumen de Venta</h2>
        <div className="space-y-3 mb-4">
          <div className="flex justify-between text-sm"><span className="text-neutral-500">Subtotal</span><span className="font-mono font-medium">S/ {subtotal.toFixed(2)}</span></div>
          <div className="flex justify-between text-sm"><span className="text-neutral-500">Descuento</span><span className="font-mono">S/ {descuento.toFixed(2)}</span></div>
          <div className="border-t border-neutral-200 pt-3 flex justify-between">
            <span className="font-semibold text-neutral-800">Total</span>
            <span className="text-xl font-bold font-mono text-brand-600">S/ {total.toFixed(2)}</span>
          </div>
        </div>

        <div className="mb-4">
          <label className="text-sm font-medium text-neutral-700 block mb-1">Metodo de Pago</label>
          <div className="grid grid-cols-5 gap-2">
            {['efectivo', 'yape', 'plin', 'tarjeta', 'otro'].map((m) => (
              <button key={m} onClick={() => setMetodoPago(m)}
                className={`py-2 rounded-lg text-xs font-medium capitalize transition-colors ${metodoPago === m ? 'bg-brand-500 text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'}`}>
                {m}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <label className="text-sm font-medium text-neutral-700 block mb-1">Observaciones</label>
          <textarea className="input-field resize-none" rows={2} value={observaciones} onChange={(e) => setObservaciones(e.target.value)} placeholder="Observaciones opcionales..." />
        </div>

        <Button onClick={handleRegister} disabled={items.length === 0 || loading} className="w-full justify-center py-3 text-base">
          {loading ? 'Registrando...' : `Registrar Venta (${items.length} item${items.length !== 1 ? 's' : ''})`}
        </Button>
      </div>

      <Modal isOpen={!!resultModal} onClose={() => setResultModal(null)} title="Venta Registrada" size="sm">
        {resultModal && (
          <div className="text-center space-y-4">
            <div className="w-14 h-14 bg-brand-100 rounded-full flex items-center justify-center mx-auto">
              <ShoppingCart className="w-7 h-7 text-brand-600" />
            </div>
            <div>
              <p className="font-semibold text-neutral-800">Venta exitosa!</p>
              <p className="text-sm text-neutral-500">N° Boleta: <span className="font-mono font-medium">{resultModal.numero_boleta}</span></p>
            </div>
            <div className="flex gap-3">
              <Button variant="secondary" className="flex-1 justify-center" onClick={() => setResultModal(null)}>Continuar</Button>
              <Button className="flex-1 justify-center" onClick={() => { setResultModal(null); navigate('/sales'); }}>Ver Historial</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
