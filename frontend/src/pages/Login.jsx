import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ email: '', password: '' });
  const [regForm, setRegForm] = useState({ nombre: '', email: '', password: '', confirmPassword: '', rol_id: '2' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [successModal, setSuccessModal] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Error al iniciar sesion');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    if (regForm.password !== regForm.confirmPassword) {
      setError('Las contrasenas no coinciden');
      return;
    }
    setLoading(true);
    try {
      await api.post('/auth/register', {
        nombre: regForm.nombre,
        email: regForm.email,
        password: regForm.password,
        rol_id: parseInt(regForm.rol_id),
      });
      setIsRegister(false);
      setForm({ email: regForm.email, password: '' });
      setError('');
      setRegForm({ nombre: '', email: '', password: '', confirmPassword: '', rol_id: '2' });
      setSuccessModal(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrar usuario');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ backgroundImage: 'url(/fondo.jpg)', backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div className="absolute inset-0 bg-black/50"></div>
      <div className="hidden md:flex w-2/5 relative bg-gradient-to-br from-brand-600/80 to-brand-800/80 items-center justify-center p-12">
        <div className="text-center text-white">
          <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-8">
            <svg className="w-10 h-10" fill="white" viewBox="0 0 24 24">
              <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 14h-2v-4H8v-2h2V9h2v2h2v2h-2v4z"/>
            </svg>
          </div>
          <h1 className="text-3xl font-bold mb-3">Nova Salud</h1>
          <p className="text-brand-200 text-lg">Sistema de Gestion Farmaceutica</p>
          <p className="text-brand-300 mt-4 text-sm">Administra tu botica de forma eficiente y moderna</p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8 relative z-10">
        <div className="w-full max-w-md">
          <div className="md:hidden text-center mb-8">
            <div className="w-14 h-14 bg-brand-500 rounded-xl flex items-center justify-center mx-auto mb-3">
              <span className="text-white font-bold text-lg">NS</span>
            </div>
            <h1 className="text-2xl font-bold text-white">Nova Salud</h1>
          </div>

          <div className="card p-8 bg-white/95 backdrop-blur-sm">
            {isRegister ? (
              <>
                <h2 className="text-xl font-bold text-neutral-800 mb-1">Crear Cuenta</h2>
                <p className="text-sm text-neutral-500 mb-6">Ingresa tus datos para registrarte</p>

                {error && (
                  <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg mb-4 border border-red-200">
                    {error}
                  </div>
                )}

                <form onSubmit={handleRegister} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">Nombre completo</label>
                    <input
                      type="text"
                      className="input-field"
                      placeholder="Juan Perez"
                      value={regForm.nombre}
                      onChange={(e) => setRegForm({ ...regForm, nombre: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">Correo electronico</label>
                    <input
                      type="email"
                      className="input-field"
                      placeholder="juan@ejemplo.com"
                      value={regForm.email}
                      onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">Contrasena</label>
                    <input
                      type="password"
                      className="input-field"
                      placeholder="Minimo 6 caracteres"
                      value={regForm.password}
                      onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                      required
                      minLength={6}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">Confirmar contrasena</label>
                    <input
                      type="password"
                      className="input-field"
                      placeholder="Repite tu contrasena"
                      value={regForm.confirmPassword}
                      onChange={(e) => setRegForm({ ...regForm, confirmPassword: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">Rol</label>
                    <select
                      className="input-field"
                      value={regForm.rol_id}
                      onChange={(e) => setRegForm({ ...regForm, rol_id: e.target.value })}
                    >
                      <option value="2">Farmaceutico</option>
                      <option value="3">Cajero</option>
                      <option value="1">Administrador</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary w-full justify-center py-2.5 mt-2"
                  >
                    {loading ? 'Registrando...' : 'Crear Cuenta'}
                  </button>
                </form>

                <p className="text-sm text-neutral-500 text-center mt-4">
                  Ya tienes cuenta?{' '}
                  <button onClick={() => { setIsRegister(false); setError(''); }} className="text-brand-600 hover:underline font-medium">
                    Iniciar sesion
                  </button>
                </p>
              </>
            ) : (
              <>
                <h2 className="text-xl font-bold text-neutral-800 mb-1">Iniciar Sesion</h2>
                <p className="text-sm text-neutral-500 mb-6">Ingresa tus credenciales para continuar</p>

                {error && (
                  <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg mb-4 border border-red-200">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">Correo electronico</label>
                    <input
                      type="email"
                      className="input-field"
                      placeholder="admin@novasalud.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">Contrasena</label>
                    <input
                      type="password"
                      className="input-field"
                      placeholder="••••••••"
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary w-full justify-center py-2.5 mt-2"
                  >
                    {loading ? 'Iniciando...' : 'Iniciar Sesion'}
                  </button>
                </form>

                <p className="text-sm text-neutral-500 text-center mt-4">
                  No tienes cuenta?{' '}
                  <button onClick={() => { setIsRegister(true); setError(''); setRegForm({ nombre: '', email: '', password: '', confirmPassword: '', rol_id: '2' }); }} className="text-brand-600 hover:underline font-medium">
                    Crear cuenta
                  </button>
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      <Modal isOpen={successModal} onClose={() => setSuccessModal(false)} title="Registro Exitoso" size="sm">
        <div className="text-center py-4">
          <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-7 h-7 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <p className="text-neutral-700 mb-6">Usuario registrado exitosamente. Ahora puede iniciar sesion.</p>
          <Button onClick={() => setSuccessModal(false)} className="w-full justify-center">Aceptar</Button>
        </div>
      </Modal>
    </div>
  );
}