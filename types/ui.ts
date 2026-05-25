export type ToastMessage = {
  id: string;
  tone: 'success' | 'error' | 'info';
  text: string;
};

export type MobileTab = 'HOME' | 'FRIENDS' | 'CREATE' | 'MESSAGES' | 'PROFILE';
