import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-google-oauth20';
import { AuthService } from '../auth.service';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly authService: AuthService,
  ) {
    const googleConfig = configService.get('googleOAuth');

    // Only initialize if Google OAuth is enabled
    if (!googleConfig || !googleConfig.enabled) {
      throw new Error(
        'Google OAuth is not enabled. Please configure the required environment variables.',
      );
    }

    const { clientID, clientSecret, callbackURL } = googleConfig;

    super({
      clientID,
      clientSecret,
      callbackURL,
      scope: ['email', 'profile'],
      passReqToCallback: false,
    });
  }

  async validate(accessToken: string, refreshToken: string, profile: any) {
    console.log('=== GOOGLE STRATEGY VALIDATE ===');
    console.log('Google Strategy - Access Token:', accessToken);
    console.log('Google Strategy - Refresh Token:', refreshToken);
    console.log('Google Strategy - Profile type:', typeof profile);
    console.log(
      'Google Strategy - Profile is null/undefined:',
      profile === null || profile === undefined,
    );
    console.log('Google Strategy - Profile keys:', Object.keys(profile || {}));
    console.log(
      'Google Strategy - Full Profile:',
      JSON.stringify(profile, null, 2),
    );
    console.log('Google Strategy - Profile ID:', profile?.id);
    console.log('Google Strategy - Profile Emails:', profile?.emails);
    console.log('Google Strategy - Profile Name:', profile?.name);
    console.log('Google Strategy - Profile Photos:', profile?.photos);
    console.log('=== END GOOGLE STRATEGY ===');

    try {
      // Additional safety check
      if (!profile) {
        console.error('Google Strategy - Profile is null/undefined');
        throw new Error('Google profile is null or undefined');
      }

      // Pass the entire profile to the auth service
      // It will handle user creation/validation internally
      const user = await this.authService.validateGoogleUser(profile);
      console.log('Google Strategy - User validated/created:', user?.id);
      return user;
    } catch (error) {
      console.error('Google Strategy - Error validating Google user:', error);
      console.error('Google Strategy - Error stack:', error.stack);
      throw error;
    }
  }
}
