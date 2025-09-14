import { registerAs } from '@nestjs/config';

export default registerAs('googleOAuth', () => {
  const clientID = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_SECRET; // Changed from GOOGLE_CLIENT_SECRET to match .env
  const callbackURL = process.env.GOOGLE_CALLBACK_URL;

  // Return empty config if Google OAuth is not configured
  // This allows the app to start without Google OAuth credentials
  if (!clientID || !clientSecret || !callbackURL) {
    console.warn(
      'Google OAuth not configured. Set GOOGLE_CLIENT_ID, GOOGLE_SECRET, and GOOGLE_CALLBACK_URL to enable Google sign-in.',
    );
    return {
      clientID: '',
      clientSecret: '',
      callbackURL: '',
      enabled: false,
    };
  }

  return {
    clientID,
    clientSecret,
    callbackURL,
    enabled: true,
  };
});
