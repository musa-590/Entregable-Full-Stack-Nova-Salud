import { useAuth } from '../context/AuthContext';

export const useAuthActions = () => {
  const { user, login, logout } = useAuth();
  return { user, login, logout, isAdmin: user?.rol === 'admin' };
};
