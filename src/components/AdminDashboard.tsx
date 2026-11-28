import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  ImagePlus,
  KeyRound,
  Link2,
  LogOut,
  Palette,
  Plus,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Trash2,
  Upload,
  User,
  Video,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DEFAULT_CONFIG, DEFAULT_TIKTOK_VIDEO_URL } from '../data/defaultConfig';
import { AdminSection, LinkIconName } from '../types/store';
import { LINK_ICON_OPTIONS, LinkIcon } from './IconRenderer';
import { PublicBioView } from './PublicBioView';

interface AdminDashboardProps {
  onNavigatePublic: () => void;
}

const BG_COLOR_PRESETS = [
  { name: 'Azul Cielo Original', hex: '#8CC3EE' },
  { name: 'Azul Pastel Suave', hex: '#A5D4F7' },
  { name: 'Rosa Rubor', hex: '#F3B8D0' },
  { name: 'Lavanda Claro', hex: '#C7B8EA' },
  { name: 'Menta Fresca', hex: '#98D8C8' },
  { name: 'Arena Cálida', hex: '#E8D5C4' },
];

const TAB_ITEMS: { id: AdminSection; label: string; icon: React.ReactNode }[] = [
  {
    id: 'profile',
    label: 'Perfil e Identidad',
    icon: <User className="w-4 h-4" />,
  },
  {
    id: 'links',
    label: 'Enlaces',
    icon: <Link2 className="w-4 h-4" />,
  },
  {
    id: 'appearance',
    label: 'Video y Apariencia',
    icon: <Palette className="w-4 h-4" />,
  },
  {
    id: 'security',
    label: 'Seguridad y Datos',
    icon: <ShieldCheck className="w-4 h-4" />,
  },
];

function readAndCompressImage(file: File, maxDim = 640): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Formato de imagen inválido'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigatePublic }) => {
  const {
    config,
    adminKey,
    lastSavedAt,
    showToast,
    logout,
    updateProfile,
    addLink,
    updateLink,
    deleteLink,
    moveLink,
    updateVideo,
    updateAdminKey,
    importConfigJson,
    resetFactoryDefaults,
  } = useStore();

  const [activeSection, setActiveSection] = useState<AdminSection>('links');
  const [showLivePreview, setShowLivePreview] = useState(true);

  // New Link form state
  const [newLinkTitle, setNewLinkTitle] = useState('');
  const [newLinkSubtitle, setNewLinkSubtitle] = useState('');
  const [newLinkIcon, setNewLinkIcon] = useState<LinkIconName>('ShoppingBag');
  const [newLinkUrl, setNewLinkUrl] = useState('https://');

  // Security & Data state
  const [newKeyInput, setNewKeyInput] = useState('');
  const [confirmKeyInput, setConfirmKeyInput] = useState('');
  const [jsonImportText, setJsonImportText] = useState('');
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const logoUploadRef = useRef<HTMLInputElement | null>(null);

  const handleCopyPublicUrl = async () => {
    const publicUrl = `${window.location.origin}/`;
    try {
      await navigator.clipboard.writeText(publicUrl);
      showToast('URL pública copiada al portapapeles');
    } catch {
      showToast('No se pudo copiar la URL');
    }
  };

  const handleAddLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLinkTitle.trim()) {
      showToast('El título del enlace es obligatorio');
      return;
    }
    addLink({
      title: newLinkTitle.trim(),
      subtitle: newLinkSubtitle.trim(),
      icon: newLinkIcon,
      url: newLinkUrl.trim() || '#',
      visible: true,
    });
    setNewLinkTitle('');
    setNewLinkSubtitle('');
    setNewLinkUrl('https://');
    showToast('Enlace agregado correctamente');
  };

  const handleUploadLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readAndCompressImage(file);
      updateProfile({ logoUrl: dataUrl });
      showToast('Logotipo actualizado');
    } catch {
      showToast('No se pudo cargar el logotipo');
    }
    e.target.value = '';
  };

  const handleChangeAdminKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (newKeyInput.trim().length < 6) {
      showToast('La nueva clave debe tener al menos 6 caracteres');
      return;
    }
    if (newKeyInput.trim() !== confirmKeyInput.trim()) {
      showToast('Las claves no coinciden');
      return;
    }
    updateAdminKey(newKeyInput.trim());
    setNewKeyInput('');
    setConfirmKeyInput('');
    showToast('Clave de acceso actualizada');
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'smakeupshop-config.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Configuración exportada en JSON');
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(config, null, 2));
      showToast('JSON copiado al portapapeles');
    } catch {
      showToast('No se pudo copiar el JSON');
    }
  };

  const handleImportText = () => {
    if (!jsonImportText.trim()) {
      showToast('Pega el contenido JSON antes de importar');
      return;
    }
    const result = importConfigJson(jsonImportText);
    if (result.ok) {
      setJsonImportText('');
      showToast('Configuración importada correctamente');
    } else {
      showToast(result.error || 'Error al importar JSON');
    }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const result = importConfigJson(content);
      if (result.ok) {
        showToast('Archivo JSON importado correctamente');
      } else {
        showToast(result.error || 'Error al leer el archivo JSON');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const detectedTikTokId = config.video.url.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/)?.[1];

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-slate-900 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 lg:px-8 py-3.5 shadow-2xs">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-sky-100 border border-sky-200 overflow-hidden shrink-0 flex items-center justify-center">
              <img
                src={config.profile.logoUrl || DEFAULT_CONFIG.profile.logoUrl}
                alt="Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
                Panel SmakeupShop
              </h1>
              <p className="text-[11px] text-slate-500 font-mono tabular-nums whitespace-nowrap">
                {lastSavedAt ? `Guardado automático · ${lastSavedAt}` : 'Guardado automático activo'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={onNavigatePublic}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#0077D4] hover:bg-sky-700 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Ver tienda pública
            </button>
            <button
              type="button"
              onClick={handleCopyPublicUrl}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              Copiar URL
            </button>
            <button
              type="button"
              onClick={() => {
                logout();
                showToast('Sesión cerrada');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      {/* Horizontal Tab Bar */}
      <div className="bg-white border-b border-slate-200 px-4 lg:px-8">
        <div className="max-w-[1280px] mx-auto flex items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Secciones del panel administrativo"
            className="flex items-center gap-1 overflow-x-auto no-scrollbar -mb-px"
          >
            {TAB_ITEMS.map((tab) => {
              const isActive = activeSection === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  id={`tab-${tab.id}`}
                  aria-selected={isActive}
                  aria-controls={`panel-${tab.id}`}
                  type="button"
                  onClick={() => setActiveSection(tab.id)}
                  className={`inline-flex items-center gap-2 px-4 py-3.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'border-[#0077D4] text-[#0077D4]'
                      : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  {tab.id === 'links' && (
                    <span
                      className={`text-[11px] font-mono tabular-nums ${
                        isActive ? 'text-[#0077D4]' : 'text-slate-400'
                      }`}
                    >
                      ({config.links.length})
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowLivePreview((prev) => !prev)}
            className="hidden lg:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Smartphone className="w-3.5 h-3.5 text-slate-500" />
            <span>{showLivePreview ? 'Ocultar vista previa' : 'Mostrar vista previa'}</span>
          </button>
        </div>
      </div>

      {/* Main Workspace */}
      <div
        className={`flex-1 w-full mx-auto px-4 lg:px-8 py-6 grid grid-cols-1 gap-8 items-start ${
          showLivePreview
            ? 'max-w-[1280px] lg:grid-cols-[minmax(0,1fr)_380px]'
            : 'max-w-4xl'
        }`}
      >
        {/* Active Tab Panel */}
        <main
          role="tabpanel"
          id={`panel-${activeSection}`}
          aria-labelledby={`tab-${activeSection}`}
          className="space-y-5 min-w-0"
        >
          {/* 1. PERFIL E IDENTIDAD */}
          {activeSection === 'profile' && (
            <>
              <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs">
                <h2 className="text-base font-bold text-slate-900">1. Logotipo y Marca</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Configura la imagen principal de la cabecera y el nombre visible debajo del logo.
                </p>

                <div className="mt-5 flex flex-col sm:flex-row sm:items-center gap-5">
                  <div className="w-24 h-24 rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden shrink-0 flex items-center justify-center p-1">
                    <img
                      src={config.profile.logoUrl || DEFAULT_CONFIG.profile.logoUrl}
                      alt="Vista previa del logotipo"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex-1 space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        URL del Logotipo o subir imagen
                      </label>
                      <div className="flex flex-wrap gap-2">
                        <input
                          type="text"
                          value={config.profile.logoUrl}
                          onChange={(e) => updateProfile({ logoUrl: e.target.value })}
                          placeholder="/assets/aistudio/logo_makeup_d4b0f555.jpeg"
                          className="flex-1 min-w-[200px] h-10 px-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                        />
                        <button
                          type="button"
                          onClick={() => logoUploadRef.current?.click()}
                          className="inline-flex items-center gap-1.5 px-3.5 h-10 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          <ImagePlus className="w-3.5 h-3.5" />
                          Subir
                        </button>
                        <button
                          type="button"
                          onClick={() => updateProfile({ logoUrl: DEFAULT_CONFIG.profile.logoUrl })}
                          className="px-3.5 h-10 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          Original
                        </button>
                        <input
                          ref={logoUploadRef}
                          type="file"
                          accept="image/*"
                          onChange={handleUploadLogo}
                          className="hidden"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Nombre de la tienda
                        </label>
                        <input
                          type="text"
                          value={config.profile.name}
                          onChange={(e) => updateProfile({ name: e.target.value })}
                          className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Handle bajo el logo
                        </label>
                        <input
                          type="text"
                          value={config.profile.brandHandle}
                          onChange={(e) => updateProfile({ brandHandle: e.target.value })}
                          className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">2. Tarjeta de Bienvenida y Ubicación</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Edita el mensaje de la fundadora y el texto centrado debajo de la tarjeta.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Etiqueta superior
                    </label>
                    <input
                      type="text"
                      value={config.profile.founderLabel}
                      onChange={(e) => updateProfile({ founderLabel: e.target.value })}
                      className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Título de bienvenida
                    </label>
                    <input
                      type="text"
                      value={config.profile.welcomeTitle}
                      onChange={(e) => updateProfile({ welcomeTitle: e.target.value })}
                      className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Mensaje principal
                  </label>
                  <textarea
                    rows={4}
                    value={config.profile.bio}
                    onChange={(e) => updateProfile({ bio: e.target.value })}
                    className="w-full p-3 rounded-xl border border-slate-300 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Ciudad / Ubicación
                    </label>
                    <input
                      type="text"
                      value={config.profile.location}
                      onChange={(e) => updateProfile({ location: e.target.value })}
                      className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Categoría
                    </label>
                    <input
                      type="text"
                      value={config.profile.category}
                      onChange={(e) => updateProfile({ category: e.target.value })}
                      className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">3. Iconos de Redes en Cabecera</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Enlaces para los dos iconos blancos situados debajo de tu logotipo.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      URL Instagram (Cabecera)
                    </label>
                    <input
                      type="url"
                      value={config.profile.instagramUrl}
                      onChange={(e) => updateProfile({ instagramUrl: e.target.value })}
                      placeholder="https://instagram.com/..."
                      className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      URL TikTok (Cabecera)
                    </label>
                    <input
                      type="url"
                      value={config.profile.tiktokUrl}
                      onChange={(e) => updateProfile({ tiktokUrl: e.target.value })}
                      placeholder="https://tiktok.com/@..."
                      className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          {/* 2. GESTOR DE ENLACES */}
          {activeSection === 'links' && (
            <>
              <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Botones y Enlaces Principales
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Edita fácilmente el link de WhatsApp, Tienda, Instagram, TikTok o agrega nuevos botones.
                    </p>
                  </div>
                  <span className="text-xs font-mono tabular-nums font-semibold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg">
                    {config.links.filter((l) => l.visible).length} activos / {config.links.length} total
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                {config.links.length === 0 ? (
                  <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-8 text-center text-xs text-slate-500">
                    No hay enlaces configurados. Usa el formulario inferior para agregar el primero.
                  </div>
                ) : (
                  config.links.map((link, idx) => (
                    <div
                      key={link.id}
                      className={`bg-white border rounded-2xl p-5 shadow-xs transition-opacity ${
                        link.visible ? 'border-slate-200' : 'border-slate-200 opacity-75'
                      }`}
                    >
                      {/* Cabecera de cada tarjeta de enlace */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-100">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 flex items-center justify-center shrink-0">
                            <LinkIcon name={link.icon} className="w-5 h-5" />
                          </span>
                          <div className="min-w-0">
                            <h3 className="text-sm font-bold text-slate-900 truncate">
                              {link.title || 'Enlace sin título'}
                            </h3>
                            <p className="text-[11px] text-slate-500 truncate">
                              {link.visible ? 'Visible en la tienda' : 'Oculto en la tienda'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {link.url && link.url !== '#' && (
                            <a
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 h-8 rounded-lg border border-slate-200 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                            >
                              <ExternalLink className="w-3 h-3" />
                              Probar
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => moveLink(link.id, 'up')}
                            disabled={idx === 0}
                            aria-label="Subir enlace"
                            className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveLink(link.id, 'down')}
                            disabled={idx === config.links.length - 1}
                            aria-label="Bajar enlace"
                            className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => updateLink(link.id, { visible: !link.visible })}
                            aria-label={link.visible ? 'Ocultar enlace' : 'Mostrar enlace'}
                            className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                          >
                            {link.visible ? (
                              <Eye className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              deleteLink(link.id);
                              showToast('Enlace eliminado');
                            }}
                            aria-label="Eliminar enlace"
                            className="w-8 h-8 flex items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Campos bien alineados */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            URL de destino (Link directo)
                          </label>
                          <input
                            type="text"
                            value={link.url}
                            onChange={(e) => updateLink(link.id, { url: e.target.value })}
                            placeholder="https://..."
                            className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-slate-50/60 focus:bg-white text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Título del botón
                          </label>
                          <input
                            type="text"
                            value={link.title}
                            onChange={(e) => updateLink(link.id, { title: e.target.value })}
                            className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Icono del botón
                          </label>
                          <select
                            value={link.icon}
                            onChange={(e) =>
                              updateLink(link.id, { icon: e.target.value as LinkIconName })
                            }
                            className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                          >
                            {LINK_ICON_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Subtítulo descriptivo
                          </label>
                          <input
                            type="text"
                            value={link.subtitle}
                            onChange={(e) => updateLink(link.id, { subtitle: e.target.value })}
                            className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                          />
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Card para agregar nuevo enlace */}
              <form
                onSubmit={handleAddLink}
                className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4"
              >
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Agregar nuevo enlace</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Añade un botón extra a tu lista pública.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Título
                    </label>
                    <input
                      type="text"
                      placeholder="Ej. Catálogo mayorista"
                      value={newLinkTitle}
                      onChange={(e) => setNewLinkTitle(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Icono
                    </label>
                    <select
                      value={newLinkIcon}
                      onChange={(e) => setNewLinkIcon(e.target.value as LinkIconName)}
                      className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                    >
                      {LINK_ICON_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Subtítulo
                    </label>
                    <input
                      type="text"
                      placeholder="Descripción corta"
                      value={newLinkSubtitle}
                      onChange={(e) => setNewLinkSubtitle(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      URL de destino
                    </label>
                    <input
                      type="text"
                      placeholder="https://..."
                      value={newLinkUrl}
                      onChange={(e) => setNewLinkUrl(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Agregar enlace a la tienda
                </button>
              </form>
            </>
          )}

          {/* 3. VIDEO Y APARIENCIA */}
          {activeSection === 'appearance' && (
            <>
              <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <Video className="w-4 h-4 text-slate-600" />
                      1. Video Tutorial de Compra (TikTok / YouTube / MP4)
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Pega el enlace de tu video de TikTok para mostrar la vista previa directamente en tu tienda.
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Título sobre el video
                  </label>
                  <input
                    type="text"
                    value={config.video.title}
                    onChange={(e) => updateVideo({ title: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Link del video (TikTok, YouTube o MP4)
                    </label>
                    <button
                      type="button"
                      onClick={() => updateVideo({ url: DEFAULT_TIKTOK_VIDEO_URL })}
                      className="text-[11px] font-semibold text-[#0077D4] hover:underline cursor-pointer"
                    >
                      Usar TikTok oficial
                    </button>
                  </div>
                  <input
                    type="text"
                    value={config.video.url}
                    onChange={(e) => updateVideo({ url: e.target.value })}
                    placeholder="https://www.tiktok.com/@smakeupshop_/video/..."
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                  {detectedTikTokId && (
                    <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 mt-2 font-medium">
                      TikTok detectado correctamente (ID: <span className="font-mono">{detectedTikTokId}</span>). La vista previa se muestra en tu página pública.
                    </p>
                  )}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    2. Color de Fondo y Pie de Página
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Personaliza el fondo principal de la página (el degradado superior se adapta automáticamente).
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="color"
                    value={config.profile.bgColor}
                    onChange={(e) => updateProfile({ bgColor: e.target.value })}
                    className="w-11 h-11 rounded-xl border border-slate-300 p-1 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={config.profile.bgColor}
                    onChange={(e) => updateProfile({ bgColor: e.target.value })}
                    className="w-32 h-10 px-3 rounded-xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                  <div className="flex items-center gap-2 flex-wrap">
                    {BG_COLOR_PRESETS.map((preset) => (
                      <button
                        key={preset.hex}
                        type="button"
                        title={preset.name}
                        onClick={() => updateProfile({ bgColor: preset.hex })}
                        style={{ backgroundColor: preset.hex }}
                        className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 cursor-pointer ${
                          config.profile.bgColor.toUpperCase() === preset.hex
                            ? 'border-slate-900 scale-110'
                            : 'border-white shadow-sm'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Texto opcional al pie de página (dejar vacío para no mostrar nada)
                  </label>
                  <input
                    type="text"
                    value={config.profile.footerText}
                    onChange={(e) => updateProfile({ footerText: e.target.value })}
                    placeholder="Vacío por defecto"
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>
            </>
          )}

          {/* 5. SEGURIDAD Y DATOS */}
          {activeSection === 'security' && (
            <>
              <form
                onSubmit={handleChangeAdminKey}
                className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <KeyRound className="w-4 h-4 text-slate-600" />
                      1. Clave de Acceso al Panel
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Actualiza la clave necesaria para desbloquear este administrador.
                    </p>
                  </div>
                  <span className="text-xs font-mono text-slate-500">
                    Actual: {adminKey.slice(0, 6)}••••
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="password"
                    placeholder="Nueva clave (mín. 6 caracteres)"
                    value={newKeyInput}
                    onChange={(e) => setNewKeyInput(e.target.value)}
                    className="h-10 px-3 rounded-xl border border-slate-300 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                  <input
                    type="password"
                    placeholder="Confirmar nueva clave"
                    value={confirmKeyInput}
                    onChange={(e) => setConfirmKeyInput(e.target.value)}
                    className="h-10 px-3 rounded-xl border border-slate-300 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  Actualizar clave
                </button>
              </form>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    2. Exportar / Importar Respaldo JSON
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Descarga o restaura toda la configuración de tu tienda en formato JSON.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Descargar JSON
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyJson}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copiar JSON
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Cargar archivo .json
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={handleImportFile}
                    className="hidden"
                  />
                </div>

                <div className="space-y-2">
                  <textarea
                    rows={4}
                    value={jsonImportText}
                    onChange={(e) => setJsonImportText(e.target.value)}
                    placeholder="O pega aquí el JSON de configuración..."
                    className="w-full p-3 rounded-xl border border-slate-300 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                  <button
                    type="button"
                    onClick={handleImportText}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0077D4] hover:bg-sky-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    Importar desde texto
                  </button>
                </div>
              </div>

              <div className="bg-white border border-red-200 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-red-900">3. Restaurar Valores de Fábrica</h2>
                  <p className="text-xs text-red-700 mt-0.5">
                    Restablece perfil, enlaces, video y clave maestra a su estado inicial.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowResetConfirm(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Restaurar valores de fábrica
                </button>
              </div>
            </>
          )}
        </main>

        {/* Live Mobile Preview Column (Desktop) */}
        {showLivePreview && (
          <aside className="hidden lg:flex flex-col items-center sticky top-24">
            <p className="text-xs font-semibold text-slate-500 mb-2.5">
              Vista previa en tiempo real
            </p>
            <div className="w-[372px] h-[720px] rounded-[34px] border-[8px] border-slate-900 bg-slate-900 shadow-xl overflow-hidden">
              <div className="w-full h-full overflow-y-auto no-scrollbar rounded-[26px]">
                <PublicBioView isPreview />
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* Modal de confirmación para restaurar valores de fábrica */}
      {showResetConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-modal-title"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-sm w-full p-6 space-y-4">
            <h3 id="reset-modal-title" className="text-base font-bold text-slate-900">
              ¿Restaurar valores de fábrica?
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Se perderán todas las modificaciones personalizadas en enlaces, productos, apariencia y
              la clave de administrador volverá a ser la predeterminada.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  resetFactoryDefaults();
                  setShowResetConfirm(false);
                }}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
              >
                Sí, restaurar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
