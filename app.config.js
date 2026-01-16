import 'dotenv/config';

export default {
  expo: {
    name: "BNHP",
    slug: "bnhp-app",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/icon.png",
    userInterfaceStyle: "light",
    splash: {
      image: "./assets/splash.png",
      resizeMode: "contain",
      backgroundColor: "#ffffff"
    },
    assetBundlePatterns: [
      "**/*"
    ],
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.bnhp.app"
    },
    android: {
      adaptiveIcon: {
        foregroundImage: "./assets/adaptive-icon.png",
        backgroundColor: "#ffffff"
      },
      package: "com.bnhp.app"
    },
    web: {
      favicon: "./assets/favicon.png"
    },
    extra: {
      supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
      supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
      web3authClientId: process.env.EXPO_PUBLIC_WEB3AUTH_CLIENT_ID,
      zeroxApiKey: process.env.EXPO_PUBLIC_ZEROX_API_KEY,
      backendUrl: process.env.EXPO_PUBLIC_BACKEND_URL,
    }
  }
};
