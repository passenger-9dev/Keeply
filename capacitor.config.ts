import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.keeply.cofre',
  appName: 'Keeply',
  webDir: 'dist',
  backgroundColor: '#0B1120',
  android: {
    backgroundColor: '#0B1120',
  },
  ios: {
    backgroundColor: '#0B1120',
    contentInset: 'never',
    scheme: 'Keeply',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1500,
      launchAutoHide: true,
      backgroundColor: '#0B1120',
      showSpinner: false,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#0B1120',
      overlaysWebView: false,
    },
    LocalNotifications: {
      iconColor: '#4E8EF7',
    },
  },
};

export default config;
