import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-github2';
import { AuthService } from '../auth.service';

@Injectable()
export class GitHubStrategy extends PassportStrategy(Strategy, 'github') {
  constructor(
    private readonly configService: ConfigService,
    private readonly authService: AuthService,
  ) {
    const githubConfig = configService.get('githubOAuth');

    // Only initialize if GitHub OAuth is enabled
    if (!githubConfig || !githubConfig.enabled) {
      throw new Error(
        'GitHub OAuth is not enabled. Please configure the required environment variables.',
      );
    }

    const { clientID, clientSecret, callbackURL } = githubConfig;

    super({
      clientID,
      clientSecret,
      callbackURL,
      scope: ['user:email'],
      passReqToCallback: false,
    });
  }

  async validate(accessToken: string, refreshToken: string, profile: any) {
    console.log('=== GITHUB STRATEGY VALIDATE ===');
    console.log('GitHub Strategy - Access Token:', accessToken);
    console.log('GitHub Strategy - Profile type:', typeof profile);
    console.log('GitHub Strategy - Profile keys:', Object.keys(profile || {}));
    console.log(
      'GitHub Strategy - Full Profile:',
      JSON.stringify(profile, null, 2),
    );
    console.log('GitHub Strategy - Profile ID:', profile?.id);
    console.log('GitHub Strategy - Profile Emails:', profile?.emails);
    console.log('GitHub Strategy - Profile Username:', profile?.username);
    console.log('GitHub Strategy - Profile Photos:', profile?.photos);
    console.log('=== END GITHUB STRATEGY ===');

    try {
      if (!profile) {
        console.error('GitHub Strategy - Profile is null/undefined');
        throw new Error('GitHub profile is null or undefined');
      }

      // Pass the entire profile to the auth service
      const user = await this.authService.validateGitHubUser(profile);
      console.log('GitHub Strategy - User validated/created:', user?.id);
      return user;
    } catch (error) {
      console.error('GitHub Strategy - Error validating GitHub user:', error);
      console.error('GitHub Strategy - Error stack:', error.stack);
      throw error;
    }
  }
}
