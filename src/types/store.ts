export type LinkIconName =
  | 'ShoppingBag'
  | 'MessageCircle'
  | 'Instagram'
  | 'Music'
  | 'Globe'
  | 'Heart'
  | 'Sparkles'
  | 'MapPin'
  | 'Phone'
  | 'Mail'
  | 'Store'
  | 'Gift'
  | 'Video'
  | 'ExternalLink'
  | 'Camera';

export interface ProfileConfig {
  name: string;
  brandHandle: string;
  logoUrl: string;
  founderLabel: string;
  welcomeTitle: string;
  bio: string;
  location: string;
  category: string;
  bgColor: string;
  instagramUrl: string;
  tiktokUrl: string;
  footerText: string;
}

export interface LinkItem {
  id: string;
  title: string;
  subtitle: string;
  icon: LinkIconName;
  url: string;
  visible: boolean;
}

export interface ProductItem {
  id: string;
  name: string;
  image: string;
  btnText: string;
  btnColor: string;
  url: string;
}

export interface VideoConfig {
  title: string;
  url: string;
}

export interface AppConfig {
  profile: ProfileConfig;
  links: LinkItem[];
  productsSectionVisible: boolean;
  productsSectionTitle: string;
  products: ProductItem[];
  video: VideoConfig;
}

export type AdminSection = 'profile' | 'links' | 'appearance' | 'security';
