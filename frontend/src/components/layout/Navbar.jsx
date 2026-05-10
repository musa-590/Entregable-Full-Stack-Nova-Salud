import { Bell } from 'lucide-react';
import StockAlert from '../shared/StockAlert';
import { useAuth } from '../../context/AuthContext';

export default function Navbar({ title }) {
  const { user } = useAuth();
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  return (
    <header className={`fixed top-0 h-16 bg-white border-b border-neutral-200 flex items-center justify-between px-4 md:px-6 z-30 ${isMobile ? 'left-0 right-0' : 'left-60 right-0'}`}>
      <h2 className="text-base md:text-lg font-semibold text-neutral-800">{title}</h2>
      <div className="flex items-center gap-3">
        <StockAlert />
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 md:w-8 md:h-8 bg-brand-100 rounded-full flex items-center justify-center">
            <span className="text-brand-700 font-medium text-xs md:text-sm">{user?.nombre?.[0]?.toUpperCase()}</span>
          </div>
          <span className="text-xs md:text-sm font-medium text-neutral-700 hidden sm:block">{user?.nombre}</span>
        </div>
      </div>
    </header>
  );
}
