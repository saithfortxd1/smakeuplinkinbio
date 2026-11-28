import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Copy,
  ExternalLink,
  Heart,
  Instagram,
  Maximize2,
  MessageCircle,
  MoreVertical,
  Pause,
  Play,
  Share2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { LinkIcon, TikTokGlyph } from './IconRenderer';

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return `rgba(140, 195, 238, ${alpha})`;
}

function formatSeconds(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function getEmbedInfo(url: string): { embedUrl: string; isTikTok: boolean } | null {
  const trimmed = url.trim();
  if (!trimmed || trimmed === 'URL_VIDEO') return null;

  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
  );
  if (ytMatch) {
    return { embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}`, isTikTok: false };
  }

  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch) {
    return { embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}`, isTikTok: false };
  }

  const tiktokMatch = trimmed.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/);
  if (tiktokMatch) {
    return {
      embedUrl: `https://www.tiktok.com/embed/v2/${tiktokMatch[1]}`,
      isTikTok: true,
    };
  }

  return null;
}

function isDirectVideoUrl(url: string): boolean {
  const trimmed = url.trim().toLowerCase();
  if (!trimmed || trimmed === 'url_video') return false;
  return (
    trimmed.endsWith('.mp4') ||
    trimmed.endsWith('.webm') ||
    trimmed.endsWith('.ogg') ||
    trimmed.startsWith('data:video/') ||
    trimmed.startsWith('blob:')
  );
}

interface PublicBioViewProps {
  isPreview?: boolean;
}

export const PublicBioView: React.FC<PublicBioViewProps> = ({ isPreview = false }) => {
  const { config, showToast } = useStore();
  const { profile, links, video } = config;

  const [logoError, setLogoError] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  // Video player state
  const videoElementRef = useRef<HTMLVideoElement | null>(null);
  const videoContainerRef = useRef<HTMLDivElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(53);

  const visibleLinks = useMemo(() => links.filter((l) => l.visible), [links]);
  const directVideo = useMemo(() => isDirectVideoUrl(video.url), [video.url]);
  const embedInfo = useMemo(() => getEmbedInfo(video.url), [video.url]);

  useEffect(() => {
    setLogoError(false);
  }, [profile.logoUrl]);

  useEffect(() => {
    if (!openMenuId) return;
    const handleOutsideClick = () => setOpenMenuId(null);
    window.addEventListener('click', handleOutsideClick);
    return () => window.removeEventListener('click', handleOutsideClick);
  }, [openMenuId]);

  useEffect(() => {
    if (directVideo || embedInfo || !isPlaying) return;
    const interval = window.setInterval(() => {
      setCurrentTime((prev) => {
        if (prev + 1 >= 53) {
          setIsPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [directVideo, embedInfo, isPlaying]);

  const handleCopyUrl = async (rawUrl: string) => {
    const target =
      !rawUrl || rawUrl === '#'
        ? window.location.origin
        : rawUrl.startsWith('#')
          ? `${window.location.origin}/${rawUrl}`
          : rawUrl;
    try {
      await navigator.clipboard.writeText(target);
      showToast('Enlace copiado al portapapeles');
    } catch {
      showToast('No se pudo copiar el enlace');
    }
    setOpenMenuId(null);
  };

  const togglePlayVideo = () => {
    if (directVideo && videoElementRef.current) {
      if (videoElementRef.current.paused) {
        videoElementRef.current.play().catch(() => {});
        setIsPlaying(true);
      } else {
        videoElementRef.current.pause();
        setIsPlaying(false);
      }
      return;
    }
    setIsPlaying((prev) => !prev);
  };

  const toggleMuteVideo = () => {
    if (directVideo && videoElementRef.current) {
      videoElementRef.current.muted = !isMuted;
    }
    setIsMuted((prev) => !prev);
  };

  const handleFullscreen = () => {
    const target = videoContainerRef.current;
    if (!target) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (target.requestFullscreen) {
      target.requestFullscreen().catch(() => {});
    }
  };

  return (
    <div
      className={`${isPreview ? 'min-h-full' : 'min-h-screen'} w-full transition-colors duration-200`}
      style={{ backgroundColor: profile.bgColor || '#8CC3EE' }}
    >
      <main className="max-w-[480px] mx-auto px-4 pt-3 pb-12 flex flex-col">
        {/* A. Cabecera / Hero Card */}
        <section
          aria-label="Identidad de la tienda"
          className="relative rounded-2xl overflow-hidden bg-white shadow-[0_8px_24px_rgba(15,23,42,0.08)]"
        >
          <div className="pt-5 pb-16 px-6 flex flex-col items-center justify-center bg-white">
            {profile.logoUrl && !logoError ? (
              <img
                src={profile.logoUrl}
                alt={`Logotipo de ${profile.name}`}
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="w-60 h-60 sm:w-64 sm:h-64 object-contain select-none"
              />
            ) : (
              <div className="w-56 h-56 rounded-full border-4 border-[#5AB2F5] bg-[#EAF6FF] flex flex-col items-center justify-center p-4 text-center">
                <span className="text-[11px] font-bold tracking-[0.16em] text-[#2F8AE0] uppercase">
                  SAMARA MOSCOTE MAKEUP SHOP
                </span>
                <span className="text-6xl font-extrabold text-[#2F8AE0] my-2 tracking-tight">
                  SM
                </span>
                <span className="text-xs font-semibold text-[#2F8AE0]">
                  {profile.brandHandle || 'smakeupshop'}
                </span>
              </div>
            )}
          </div>

          <div
            className="absolute inset-x-0 bottom-0 h-32 pointer-events-none"
            style={{
              background: `linear-gradient(to bottom, ${hexToRgba(profile.bgColor, 0)} 0%, ${hexToRgba(profile.bgColor, 0.85)} 65%, ${hexToRgba(profile.bgColor, 1)} 100%)`,
            }}
          />

          <div className="absolute inset-x-0 bottom-2.5 flex flex-col items-center justify-end z-10 px-4">
            <span className="text-white font-extrabold text-[22px] tracking-tight drop-shadow-[0_2px_6px_rgba(0,0,0,0.28)] leading-none">
              {profile.brandHandle || 'smakeupshop'}
            </span>
            <div className="flex items-center justify-center gap-2 mt-2">
              <a
                href={profile.instagramUrl || '#'}
                target={profile.instagramUrl && profile.instagramUrl !== '#' ? '_blank' : undefined}
                rel="noopener noreferrer"
                aria-label="Instagram de SmakeupShop"
                className="w-10 h-10 flex items-center justify-center text-white rounded-full hover:bg-white/20 transition-transform active:scale-95"
              >
                <Instagram className="w-5 h-5 drop-shadow-sm" strokeWidth={2.2} />
              </a>
              <a
                href={profile.tiktokUrl || '#'}
                target={profile.tiktokUrl && profile.tiktokUrl !== '#' ? '_blank' : undefined}
                rel="noopener noreferrer"
                aria-label="TikTok de SmakeupShop"
                className="w-10 h-10 flex items-center justify-center text-white rounded-full hover:bg-white/20 transition-transform active:scale-95"
              >
                <TikTokGlyph className="w-5 h-5 drop-shadow-sm" />
              </a>
            </div>
          </div>
        </section>

        {/* B. Tarjeta de Presentación ("De la fundadora") */}
        <section aria-label="De la fundadora" className="mt-4">
          <p className="text-white font-bold text-[14px] text-center mb-2.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.08)]">
            {profile.founderLabel || '💕 De la fundadora'}
          </p>
          <div className="bg-white rounded-2xl p-6 shadow-[0_4px_14px_rgba(15,23,42,0.06)]">
            <h1 className="text-[22px] font-extrabold text-slate-900 mb-3 tracking-tight">
              {profile.welcomeTitle}
            </h1>
            <p className="text-[14.5px] leading-[1.6] text-slate-800 whitespace-pre-line">
              {profile.bio}
            </p>
          </div>
        </section>

        {/* C. Ubicación y Categoría */}
        <section aria-label="Ubicación y categoría" className="my-5 text-center">
          <p className="text-white font-bold text-[15px] leading-snug drop-shadow-[0_1px_2px_rgba(0,0,0,0.08)]">
            {profile.location}
            <br />
            {profile.category}
          </p>
        </section>

        {/* D. Lista de Enlaces (Links) */}
        <section aria-label="Enlaces principales" className="flex flex-col gap-3">
          {visibleLinks.map((link) => {
            const isMenuOpen = openMenuId === link.id;
            const isExternal = link.url && link.url !== '#' && !link.url.startsWith('#');
            return (
              <div
                key={link.id}
                className="relative bg-white rounded-xl border-2 border-black shadow-[0_2px_0_rgba(0,0,0,0.08)] transition-transform duration-150 hover:-translate-y-[1px]"
              >
                <div className="flex items-center min-h-[60px] px-3 py-2 gap-2">
                  <a
                    href={link.url || '#'}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    onClick={(e) => {
                      if (!link.url || link.url === '#') {
                        e.preventDefault();
                        showToast(`Enlace "${link.title}" sin URL configurada`);
                      }
                    }}
                    className="flex items-center flex-1 min-w-0 gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 rounded-lg"
                  >
                    <span className="w-9 h-9 flex items-center justify-center text-slate-900 shrink-0">
                      <LinkIcon name={link.icon} className="w-7 h-7" />
                    </span>
                    <span className="flex-1 min-w-0 text-center pr-1">
                      <span className="block font-bold text-[15px] text-slate-900 leading-tight truncate">
                        {link.title}
                      </span>
                      {link.subtitle && (
                        <span className="block text-[11px] text-slate-500 leading-snug mt-0.5 truncate">
                          {link.subtitle}
                        </span>
                      )}
                    </span>
                  </a>

                  <button
                    type="button"
                    aria-label={`Opciones para ${link.title}`}
                    aria-expanded={isMenuOpen}
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenMenuId(isMenuOpen ? null : link.id);
                    }}
                    className="w-9 h-9 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors shrink-0"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>

                {isMenuOpen && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute right-2 top-[calc(100%+6px)] z-30 w-44 bg-white rounded-xl border border-slate-200 shadow-lg py-1.5 text-left"
                  >
                    <button
                      type="button"
                      onClick={() => handleCopyUrl(link.url)}
                      className="w-full px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 flex items-center gap-2"
                    >
                      <Copy className="w-3.5 h-3.5 text-slate-500" />
                      Copiar enlace
                    </button>
                    {isExternal && (
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setOpenMenuId(null)}
                        className="w-full px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 flex items-center gap-2"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                        Abrir enlace
                      </a>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </section>

        {/* F. Sección de Video */}
        <section aria-label="Video tutorial de compra" className="mt-7 flex flex-col items-center">
          <h2 className="text-white font-bold text-[15px] text-center mb-3.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.08)]">
            {video.title}
          </h2>

          <div
            ref={videoContainerRef}
            className={`w-full ${
              embedInfo?.isTikTok ? 'max-w-[325px] h-[578px]' : 'max-w-[260px] aspect-[9/16]'
            } rounded-xl overflow-hidden bg-slate-950 relative shadow-lg`}
          >
            {embedInfo ? (
              <iframe
                src={embedInfo.embedUrl}
                title={video.title}
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full border-0 bg-black"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
              />
            ) : directVideo ? (
              <>
                <video
                  ref={videoElementRef}
                  src={video.url}
                  playsInline
                  muted={isMuted}
                  onTimeUpdate={() => {
                    if (videoElementRef.current) {
                      setCurrentTime(videoElementRef.current.currentTime);
                    }
                  }}
                  onLoadedMetadata={() => {
                    if (videoElementRef.current && videoElementRef.current.duration) {
                      setDuration(videoElementRef.current.duration);
                    }
                  }}
                  onEnded={() => setIsPlaying(false)}
                  onClick={togglePlayVideo}
                  className="w-full h-full object-cover cursor-pointer"
                />
                {!isPlaying && (
                  <button
                    type="button"
                    onClick={togglePlayVideo}
                    aria-label="Reproducir video"
                    className="absolute inset-0 flex items-center justify-center bg-black/25 hover:bg-black/35 transition-colors"
                  >
                    <span className="w-12 h-12 rounded-full bg-white/90 text-slate-900 flex items-center justify-center shadow-lg">
                      <Play className="w-5 h-5 fill-slate-900 ml-0.5" />
                    </span>
                  </button>
                )}
              </>
            ) : (
              <div
                onClick={togglePlayVideo}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    togglePlayVideo();
                  }
                }}
                aria-label="Reproducir o pausar tutorial"
                className="w-full h-full relative cursor-pointer select-none flex flex-col justify-between bg-gradient-to-b from-slate-900 via-slate-950 to-black text-white p-3"
              >
                <div className="flex items-center justify-between gap-2 z-10">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-7 h-7 rounded-full bg-[#8CC3EE] overflow-hidden shrink-0 border border-white/40 flex items-center justify-center text-[10px] font-bold text-slate-900">
                      SM
                    </div>
                    <div className="min-w-0 text-left">
                      <p className="text-[11px] font-bold leading-tight truncate">
                        tienda de maquillaje
                      </p>
                      <p className="text-[10px] text-white/75 truncate">
                        {profile.brandHandle || 'smakeupshop'}_
                      </p>
                    </div>
                  </div>
                  <TikTokGlyph className="w-4 h-4 text-white/90 shrink-0" />
                </div>

                <div className="relative flex-1 flex flex-col items-center justify-center px-3 text-center">
                  <p className="text-[13px] font-bold leading-snug text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] mb-3">
                    ¿cómo realizar tu pedido fácil y rápido por nuestra tienda virtual?
                  </p>
                  <div
                    className={`w-11 h-11 rounded-full bg-white/25 backdrop-blur-sm flex items-center justify-center transition-transform ${
                      isPlaying ? 'scale-90 opacity-80' : 'scale-100'
                    }`}
                  >
                    {isPlaying ? (
                      <Pause className="w-5 h-5 text-white fill-white" />
                    ) : (
                      <Play className="w-5 h-5 text-white fill-white ml-0.5" />
                    )}
                  </div>

                  <div className="absolute right-1 bottom-4 flex flex-col items-center gap-3 text-white/90">
                    <div className="flex flex-col items-center">
                      <Heart className="w-4 h-4 fill-white/90" />
                      <span className="text-[9px] font-mono tabular-nums mt-0.5">13</span>
                    </div>
                    <div className="flex flex-col items-center">
                      <MessageCircle className="w-4 h-4" />
                      <span className="text-[9px] font-mono tabular-nums mt-0.5">1</span>
                    </div>
                    <div className="flex flex-col items-center">
                      <Share2 className="w-4 h-4" />
                      <span className="text-[9px] font-mono tabular-nums mt-0.5">0</span>
                    </div>
                  </div>
                </div>

                <div className="h-7" />
              </div>
            )}

            {!embedInfo && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-2.5 py-2 flex items-center justify-between text-white z-20"
              >
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={togglePlayVideo}
                    aria-label={isPlaying ? 'Pausar video' : 'Reproducir video'}
                    className="p-1 hover:text-sky-300 transition-colors"
                  >
                    {isPlaying ? (
                      <Pause className="w-3.5 h-3.5 fill-current" />
                    ) : (
                      <Play className="w-3.5 h-3.5 fill-current" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={toggleMuteVideo}
                    aria-label={isMuted ? 'Activar sonido' : 'Silenciar'}
                    className="p-1 hover:text-sky-300 transition-colors"
                  >
                    {isMuted ? (
                      <VolumeX className="w-3.5 h-3.5" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <span className="text-[11px] font-mono tabular-nums text-white/90">
                    {formatSeconds(currentTime)}/{formatSeconds(duration)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleFullscreen}
                  aria-label="Pantalla completa"
                  className="p-1 hover:text-sky-300 transition-colors"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Footer personalizado opcional (sin Beacons por defecto) */}
        {profile.footerText?.trim() && (
          <footer className="mt-8 text-center">
            <span className="text-white/95 font-semibold text-xs tracking-wide">
              {profile.footerText}
            </span>
          </footer>
        )}
      </main>
    </div>
  );
};
