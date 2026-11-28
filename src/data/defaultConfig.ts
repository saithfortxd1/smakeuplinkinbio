import { AppConfig } from '../types/store';

export const STORAGE_KEY = 'smakeupshop_bio_config_v3';
export const ADMIN_KEY_STORAGE = 'smakeupshop_admin_access_key_v1';
export const SESSION_TOKEN_KEY = 'smakeupshop_admin_session_v1';
export const DEFAULT_ADMIN_KEY = 'sk_smakeup_admin_2026';

export const DEFAULT_TIKTOK_VIDEO_URL =
  'https://www.tiktok.com/@smakeupshop_/video/7557481413004545291?is_from_webapp=1&sender_device=pc&web_id=7691532521108833798';

export const DEFAULT_CONFIG: AppConfig = {
  profile: {
    name: 'Samara Moscote',
    brandHandle: 'smakeupshop',
    logoUrl: '/assets/aistudio/logo_makeup_d4b0f555.jpeg',
    founderLabel: '💕 De la fundadora',
    welcomeTitle: '¡Para tí 💄 !',
    bio: '¡Hola, hermosa comunidad! 🌸 Soy Samara Moscote, fundadora de SmakeupShop 💋 Creé esta tienda con amor para que encuentres productos que te inspiren a brillar y sentirte segura. ✨ Aquí celebramos la autenticidad, el color y la confianza en ti misma. 💖 ¡Gracias por ser parte de esta familia tan linda! 🫶',
    location: 'Riohacha - La Guajira',
    category: 'Tienda de maquillaje',
    bgColor: '#8CC3EE',
    instagramUrl: 'https://instagram.com/smakeupshop_',
    tiktokUrl: 'https://tiktok.com/@smakeupshop_',
    footerText: '',
  },
  links: [
    {
      id: '1',
      title: 'Tienda',
      subtitle: 'Calidad, estilo y color para realzar lo mejor de ti.',
      icon: 'ShoppingBag',
      url: 'https://ganvent.shop/smakeupshop',
      visible: true,
    },
    {
      id: '2',
      title: 'WhatsApp',
      subtitle: 'Contáctanos 🥰',
      icon: 'MessageCircle',
      url: 'https://wa.link/qnkb2r',
      visible: true,
    },
    {
      id: '3',
      title: 'Instagram',
      subtitle: 'Síguenos y descubre nuevas tendencias ✨',
      icon: 'Instagram',
      url: 'https://instagram.com/smakeupshop_',
      visible: true,
    },
    {
      id: '4',
      title: 'Tik Tok',
      subtitle: 'Tips, tendencias y diversión 💫',
      icon: 'Music',
      url: 'https://tiktok.com/@smakeupshop_',
      visible: true,
    },
  ],
  productsSectionVisible: false,
  productsSectionTitle: '',
  products: [],
  video: {
    title: 'Mira lo fácil que es hacer una compra 👇',
    url: DEFAULT_TIKTOK_VIDEO_URL,
  },
};
