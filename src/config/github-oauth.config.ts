import { registerAs } from '@nestjs/config';

export default registerAs('githubOAuth', () => {
  const clientID = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;
  const callbackURL = process.env.GITHUB_CALLBACK_URL;

  // Return empty config if GitHub OAuth is not configured
  if (!clientID || !clientSecret || !callbackURL) {
    console.warn(
      'GitHub OAuth not configured. Set GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, and GITHUB_CALLBACK_URL to enable GitHub sign-in.',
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
