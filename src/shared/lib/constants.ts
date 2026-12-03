export const ROUTES = {
  HOME: '/',
  SERVER_ERROR: '/500',
  SKILL: '/skill/:id',
  PROFILE: '/profile',
  FAVORITES: '/favorites',
  ALL_SKILLS: '/all-skills',
  CREATE: '/create',
  LOGIN: '/login',
  REGISTER: '/register',
  ABOUT: '/about',
} as const

export const SKILL_CATEGORIES = [
  'Программирование',
  'Дизайн',
  'Языки',
  'Музыка',
  'Спорт',
  'Кулинария',
  'Фото и видео',
  'Бизнес',
  'Другое',
] as const

export const LOCAL_STORAGE_KEYS = {
  AUTH_USER: 'skillswap_auth_user',
  FAVORITES: 'skillswap_favorites',
  REQUESTS: 'skillswap_requests',
  NOTIFICATIONS: 'skillswap_notifications',
  THEME: 'skillswap_theme',
  REGISTERED_USERS: 'skillswap_registered_users',
  REGISTERED_SKILLS: 'skillswap_registered_skills',
} as const
