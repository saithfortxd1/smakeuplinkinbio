import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, HelpCircle, KeyRound, Lock } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DEFAULT_ADMIN_KEY } from '../data/defaultConfig';

interface AdminLoginProps {
  onNavigatePublic: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onNavigatePublic }) => {
  const { login, showToast } = useStore();
  const [keyInput, setKeyInput] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyInput.trim()) {
      setErrorMsg('Ingresa la clave de acceso para continuar.');
      return;
    }
    const ok = login(keyInput);
    if (ok) {
      setErrorMsg(null);
      showToast('Sesión iniciada correctamente');
    } else {
      setErrorMsg('Clave de acceso incorrecta. Verifica e inténtalo de nuevo.');
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
        <div className="flex items-center justify-between mb-6">
          <button
            type="button"
            onClick={onNavigatePublic}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver a la tienda
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowHint((prev) => !prev)}
              onMouseEnter={() => setShowHint(true)}
              onMouseLeave={() => setShowHint(false)}
              aria-label="Ayuda sobre la clave de acceso"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            {showHint && (
              <div className="absolute right-0 top-full mt-2 w-64 bg-slate-900 text-white text-xs rounded-xl p-3 shadow-lg z-20">
                <p className="font-medium text-slate-200 mb-1">Clave maestra de prueba:</p>
                <code className="block font-mono text-[11px] bg-slate-800 px-2 py-1 rounded text-sky-300 select-all">
                  {DEFAULT_ADMIN_KEY}
                </code>
              </div>
            )}
          </div>
        </div>

        <div className="w-11 h-11 rounded-xl bg-slate-900 text-white flex items-center justify-center mb-5">
          <Lock className="w-5 h-5" />
        </div>

        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          Acceso al Panel Privado
        </h1>
        <p className="text-sm text-slate-500 mt-1.5">
          Introduce tu <span className="font-medium text-slate-700">Admin Access Key</span> para
          gestionar la página de SmakeupShop.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-access-key"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Admin Access Key
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="admin-access-key"
                type={showKey ? 'text' : 'password'}
                value={keyInput}
                onChange={(e) => {
                  setKeyInput(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="sk_smakeup_..."
                autoComplete="current-password"
                className="w-full h-11 pl-10 pr-10 rounded-xl border border-slate-300 bg-white text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                aria-label={showKey ? 'Ocultar clave' : 'Mostrar clave'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {errorMsg && (
            <p role="alert" className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Desbloquear panel
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>Clave por defecto para pruebas:</span>
          <button
            type="button"
            onClick={() => {
              setKeyInput(DEFAULT_ADMIN_KEY);
              setErrorMsg(null);
            }}
            className="font-mono text-[11px] text-sky-700 hover:text-sky-900 underline underline-offset-2"
          >
            Usar clave demo
          </button>
        </div>
      </div>
    </div>
  );
};
