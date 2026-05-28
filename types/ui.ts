export type ToastMessage = {
  id: string;
  tone: 'success' | 'error' | 'info';
  text: string;
};

export type MobileTab =
  | 'HOME'
  | 'EXPLORE'
  | 'NOTIFICATIONS'
  | 'MESSAGES'
  | 'BOOKMARKS'
  | 'PROFILE'
  | 'MORE'
  | 'CREATE';
export type ThemeMode = 'light' | 'dark' | 'system';
