import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingCart, History, Truck, BarChart3, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAlert } from '../../context/AlertContext';

export default function Sidebar() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const { user, logout } = useAuth();
  const { alerts } = useAlert();
  const navigate = useNavigate();
  const unreadCount = alerts.filter((a) => !a.leida).length;

  if (isMobile) return null;

  const links = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/inventory', icon: Package, label: 'Inventario', badge: unreadCount || null },
    { to: '/sales/new', icon: ShoppingCart, label: 'Nueva Venta' },
    { to: '/sales', icon: History, label: 'Historial de Ventas' },
    { to: '/suppliers', icon: Truck, label: 'Proveedores' },
    { to: '/reports', icon: BarChart3, label: 'Reportes' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="fixed left-0 top-0 h-full w-60 bg-white border-r border-neutral-200 flex flex-col z-40">
      <div className="px-5 py-5 border-b border-neutral-200">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">NS</span>
          </div>
          <div>
            <h1 className="font-semibold text-neutral-800 text-sm leading-tight">Nova Salud</h1>
            <p className="text-xs text-neutral-500">Botica</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {links.map(({ to, icon: Icon, label, badge }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <Icon className="w-4 h-4" />
            <span className="flex-1">{label}</span>
            {badge > 0 && (
              <span className="bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {badge}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="px-4 py-4 border-t border-neutral-200">
        <div className="mb-3">
          <p className="text-sm font-medium text-neutral-800 truncate">{user?.nombre}</p>
          <p className="text-xs text-neutral-500 capitalize">{user?.rol}</p>
        </div>
        <button onClick={handleLogout} className="sidebar-link w-full text-red-600 hover:bg-red-50 hover:text-red-700">
          <LogOut className="w-4 h-4" />
          <span> Cerrar Sesion</span>
        </button>
      </div>
    </aside>
  );
}