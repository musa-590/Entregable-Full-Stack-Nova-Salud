import { useState, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { LayoutDashboard, Package, ShoppingCart, Users, Settings, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAlert } from '../../context/AlertContext';

const titles = {
  '/dashboard': 'Dashboard',
  '/inventory': 'Inventario',
  '/sales/new': 'Nueva Venta',
  '/sales': 'Historial de Ventas',
  '/suppliers': 'Proveedores',
  '/reports': 'Reportes',
};

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { alerts } = useAlert();
  const title = titles[location.pathname] || 'Nova Salud';
  const [showConfig, setShowConfig] = useState(false);
  const unreadCount = alerts.filter((a) => !a.leida).length;
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    setIsTransitioning(true);
    const timer = setTimeout(() => setIsTransitioning(false), 300);
    return () => clearTimeout(timer);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  const mobileTabs = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/sales/new', icon: ShoppingCart, label: 'Ventas', badge: unreadCount || null },
    { to: '/inventory', icon: Package, label: 'Inventario' },
    { to: '/suppliers', icon: Users, label: 'Proveedores' },
    { to: '#', icon: Settings, label: 'Config', onClick: () => setShowConfig(true) },
  ];

  return (
    <div className="min-h-screen bg-neutral-50">
      {isMobile ? (
        <>
          <div className="ml-0">
            <Navbar title={title} />
            <main className="pt-16 min-h-screen overflow-y-auto pb-20">
              <div className="p-4">
                <Outlet />
              </div>
            </main>
          </div>

          <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-200 z-50 px-2 py-2">
            <div className="flex justify-around items-center">
              {mobileTabs.map(({ to, icon: Icon, label, badge, onClick }) => (
                <button
                  key={label}
                  onClick={onClick || (() => navigate(to))}
                  className={`flex flex-col items-center justify-center px-3 py-2 rounded-lg transition-colors ${
                    location.pathname === to ? 'text-brand-600' : 'text-neutral-500'
                  }`}
                >
                  <div className="relative">
                    <Icon className="w-5 h-5" />
                    {badge > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                        {badge}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] mt-1 font-medium">{label}</span>
                </button>
              ))}
            </div>
          </nav>

          {showConfig && (
            <div className="fixed inset-0 bg-black/50 z-50" onClick={() => setShowConfig(false)}>
              <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl p-4" onClick={(e) => e.stopPropagation()}>
                <div className="w-10 h-1 bg-neutral-300 rounded-full mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-neutral-800 mb-4">Configuracion</h3>
                <button
                  onClick={() => { setShowConfig(false); navigate('/reports'); }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-neutral-50 rounded-lg"
                >
                  <Settings className="w-5 h-5 text-neutral-600" />
                  <span className="text-neutral-700">Reportes</span>
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-red-50 rounded-lg"
                >
                  <LogOut className="w-5 h-5 text-red-600" />
                  <span className="text-red-600">Cerrar Sesion</span>
                </button>
                <button
                  onClick={() => setShowConfig(false)}
                  className="w-full mt-2 py-3 text-neutral-500 hover:text-neutral-700"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        <>
          <Sidebar />
          <div className="ml-60">
            <Navbar title={title} />
<main className="pt-16 min-h-screen overflow-y-auto">
              <div className={`p-6 transition-opacity duration-300 ${isTransitioning ? 'opacity-0' : 'opacity-100'}`}>
                <Outlet />
              </div>
            </main>
          </div>
        </>
      )}
    </div>
  );
}