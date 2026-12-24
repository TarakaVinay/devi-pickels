import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, UserCheck, LogOut, ArrowRight, CheckCircle2 } from 'lucide-react';

type Props = {
  message: string;
  onLoginSuccess: () => void;
};

export default function Login({ message, onLoginSuccess }: Props) {
  const { user, isAuthenticated, login, register, logout } = useAuth();

  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [apiSuccess, setApiSuccess] = useState('');

  // If already authenticated, show account summary view
  if (isAuthenticated && user) {
    return (
      <section className="pt-32 pb-20 md:pt-40 md:pb-28 min-h-[calc(100vh-72px)] texture-paper flex items-center justify-center">
        <div
          className="bg-white p-8 rounded-2xl border max-w-md w-full mx-4 shadow-xl text-center"
          style={{ borderColor: 'var(--border-gold)' }}
        >
          <div
            className="w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-4 shadow"
            style={{ background: 'var(--maroon)', color: 'var(--gold-light)' }}
          >
            <UserCheck size={32} />
          </div>

          <h2 className="font-display text-2xl font-bold mb-1" style={{ color: 'var(--dark)' }}>
            Welcome, {user.full_name || user.email.split('@')[0]}!
          </h2>
          <p className="text-xs text-gray-500 mb-6 font-mono">{user.email}</p>

          <div className="bg-amber-50/60 border border-amber-200/80 rounded-xl p-4 text-left text-xs space-y-2 mb-6">
            <div className="flex justify-between pb-1 border-b border-amber-200/50">
              <span className="text-gray-500 font-semibold">Status:</span>
              <span className="font-semibold text-emerald-800 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
                {user.role === 'admin' ? 'Administrator' : 'Active Member'}
              </span>
            </div>
            {user.phone && (
              <div className="flex justify-between pb-1 border-b border-amber-200/50">
                <span className="text-gray-500 font-semibold">Phone:</span>
                <span className="font-medium text-gray-800">{user.phone}</span>
              </div>
            )}
            {user.city && (
              <div className="flex justify-between">
                <span className="text-gray-500 font-semibold">Delivery City:</span>
                <span className="font-medium text-gray-800">{user.city}</span>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <button
              onClick={onLoginSuccess}
              className="btn-gold w-full py-3 rounded-xl font-bold text-sm tracking-wide shadow flex items-center justify-center gap-2"
            >
              <span>Continue Shopping</span>
              <ArrowRight size={16} />
            </button>

            {user.role === 'admin' && (
              <a
                href="#admin"
                className="block w-full py-2.5 rounded-xl text-xs font-bold text-amber-900 bg-amber-100 hover:bg-amber-200 transition-colors"
              >
                Go to Admin Portal →
              </a>
            )}

            <button
              onClick={logout}
              className="w-full py-2.5 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 border border-red-200 transition-colors flex items-center justify-center gap-1.5"
            >
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </div>
      </section>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setLoading(true);
    setApiError('');
    setApiSuccess('');

    try {
      if (isLogin) {
        const res = await login(email, password);
        if (res.success) {
          onLoginSuccess();
        } else {
          setApiError(res.error || 'Invalid credentials');
        }
      } else {
        const res = await register({
          email,
          password,
          full_name: fullName.trim() || undefined,
          phone: phone.trim() || undefined,
        });

        if (res.success) {
          setApiSuccess('Account created successfully!');
          onLoginSuccess();
        } else {
          setApiError(res.error || 'Registration failed');
        }
      }
    } catch (err: any) {
      setApiError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsLogin(!isLogin);
    setApiError('');
    setApiSuccess('');
    setEmail('');
    setPassword('');
    setFullName('');
    setPhone('');
  };

  return (
    <section className="pt-32 pb-20 md:pt-40 md:pb-28 min-h-[calc(100vh-72px)] texture-paper flex items-center justify-center">
      <div
        className="bg-white p-8 rounded-2xl border max-w-md w-full mx-4 shadow-xl"
        style={{ borderColor: 'var(--border-gold)' }}
      >
        <h2 className="font-display text-3xl font-bold mb-2 text-center" style={{ color: 'var(--dark)' }}>
          {isLogin ? 'Welcome Back' : 'Create an Account'}
        </h2>
        <p className="text-xs text-center text-gray-500 mb-6">
          {isLogin
            ? 'Sign in with your email & password to manage orders & checkout'
            : 'Register for exclusive traditional Andhra pickle offerings'}
        </p>

        {message && isLogin && !apiSuccess && !apiError && (
          <div
            className="mb-5 p-3 rounded-xl font-medium text-xs text-center border"
            style={{
              backgroundColor: '#fdf8f5',
              color: 'var(--maroon)',
              borderColor: 'rgba(139, 26, 26, 0.2)',
            }}
          >
            {message}
          </div>
        )}

        {apiSuccess && (
          <div className="mb-5 p-3 rounded-xl font-medium text-xs text-center border bg-green-50 text-green-800 border-green-200 flex items-center justify-center gap-2">
            <CheckCircle2 size={16} />
            <span>{apiSuccess}</span>
          </div>
        )}

        {apiError && (
          <div className="mb-5 p-3 rounded-xl font-medium text-xs text-center border bg-red-50 text-red-700 border-red-200">
            {apiError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--dark)' }}>
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full p-2.5 rounded-xl border outline-none text-sm focus:border-amber-600 transition-colors"
                  style={{ borderColor: 'var(--border-gold)' }}
                  placeholder="e.g. Ramesh Kumar"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--dark)' }}>
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full p-2.5 rounded-xl border outline-none text-sm focus:border-amber-600 transition-colors"
                  style={{ borderColor: 'var(--border-gold)' }}
                  placeholder="+91 98765 43210"
                  disabled={loading}
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--dark)' }}>
              Email Address *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-2.5 rounded-xl border outline-none text-sm focus:border-amber-600 transition-colors"
              style={{ borderColor: 'var(--border-gold)' }}
              placeholder="you@example.com"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--dark)' }}>
              Password *
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-2.5 rounded-xl border outline-none text-sm focus:border-amber-600 transition-colors"
              style={{ borderColor: 'var(--border-gold)' }}
              placeholder="••••••••"
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            className="w-full p-3 rounded-xl font-bold text-white transition-all duration-300 hover:shadow-lg mt-5 disabled:opacity-70 flex justify-center items-center shadow"
            style={{ background: 'var(--maroon)' }}
            disabled={loading}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Signing In...
              </span>
            ) : isLogin ? (
              'Sign In'
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        <p className="text-center text-xs mt-6" style={{ color: '#5C4033' }}>
          {isLogin ? "Don't have an account yet? " : 'Already registered? '}
          <a href="#" onClick={toggleMode} className="font-bold underline ml-1" style={{ color: 'var(--maroon)' }}>
            {isLogin ? 'Sign up' : 'Log in'}
          </a>
        </p>
      </div>
    </section>
  );
}
