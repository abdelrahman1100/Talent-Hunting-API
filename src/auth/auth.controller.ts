import {
  Controller,
  Post,
  Body,
  UploadedFile,
  UseInterceptors,
  Req,
  UseGuards,
  Get,
  Res,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiConsumes,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { Public } from './decorators/public.decorator';
import { AuthResponse } from './dto/auth-response.dto';
import { GoogleAuthGuard } from './guards/google-auth.guard';
import { GitHubAuthGuard } from './guards/github-auth.guard';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({
    status: 201,
    description: 'User successfully registered',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'number' },
        name: { type: 'string' },
        email: { type: 'string' },
        user_img: { type: 'string', nullable: true },
        gender_id: { type: 'number', nullable: true },
        nationality_id: { type: 'number', nullable: true },
      },
    },
  })
  @ApiResponse({
    status: 409,
    description: 'User with this email already exists',
  })
  @UseInterceptors(FileInterceptor('user_img'))
  async register(@Body() registerDto: RegisterDto): Promise<AuthResponse> {
    return await this.authService.register(registerDto);
  }

  @Public()
  @Post('login')
  @ApiOperation({ summary: 'Login a user' })
  @ApiResponse({
    status: 200,
    description: 'JWT access and refresh tokens',
    schema: {
      type: 'object',
      properties: {
        accessToken: { type: 'string' },
        refreshToken: { type: 'string' },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid credentials',
  })
  async login(@Body() loginDto: LoginDto): Promise<{
    accessToken: string;
    refreshToken: string;
    user: AuthResponse;
  }> {
    return await this.authService.login(loginDto);
  }

  @Public()
  @Post('refresh')
  @ApiOperation({ summary: 'Refresh JWT tokens' })
  @ApiResponse({
    status: 200,
    description: 'New access and refresh tokens',
    schema: {
      type: 'object',
      properties: {
        accessToken: { type: 'string' },
        refreshToken: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Invalid refresh token' })
  async refresh(@Body('refreshToken') refreshToken: string) {
    return this.authService.refresh(refreshToken);
  }

  @Post('logout')
  @ApiOperation({ summary: 'Logout a user' })
  @ApiResponse({ status: 200, description: 'User logged out successfully' })
  async logout(@Req() req) {
    const userId = req.user?.sub;
    if (!userId) throw new Error('User not authenticated');
    await this.authService.logout(userId);
    return { message: 'User logged out successfully' };
  }

  @Public()
  @Get('google')
  @UseGuards(GoogleAuthGuard)
  @ApiOperation({ summary: 'Initiate Google OAuth login' })
  @ApiResponse({ status: 200, description: 'Redirects to Google OAuth' })
  async googleAuth() {
    // This endpoint initiates Google OAuth
    // The guard will handle the redirect to Google
  }

  @Public()
  @Get('google/status')
  @ApiOperation({ summary: 'Check Google OAuth status' })
  @ApiResponse({
    status: 200,
    description: 'Google OAuth configuration status',
  })
  async googleStatus() {
    try {
      const googleConfig = this.authService.getGoogleOAuthConfig();
      return {
        enabled: googleConfig.enabled,
        message: googleConfig.enabled
          ? 'Google OAuth is enabled'
          : 'Google OAuth is not configured',
      };
    } catch (error) {
      return { enabled: false, message: 'Google OAuth configuration error' };
    }
  }

  @Public()
  @Get('google/callback')
  @UseGuards(GoogleAuthGuard)
  @ApiOperation({ summary: 'Google OAuth callback' })
  @ApiResponse({
    status: 200,
    description: 'Google OAuth successful, returns tokens',
  })
  async googleCallback(@Req() req, @Res() res: Response) {
    try {
      console.log('Google callback received, req.user:', req.user);

      // The user object is attached by the Google strategy
      const user = req.user;

      if (!user) {
        console.error('No user object found in request');
        return res
          .status(401)
          .json({ message: 'Google authentication failed - no user data' });
      }

      console.log('Processing Google user:', user);

      // Use the new loginWithGoogle method for consistency
      const result = await this.authService.loginWithGoogle(user);

      console.log('Google login successful, tokens generated');

      // For development, you can redirect to frontend with tokens
      // For production, you might want to set cookies or handle differently
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
      const redirectUrl = `${frontendUrl}/auth/google/callback?token=${result.accessToken}&user=${encodeURIComponent(
        JSON.stringify({
          id: user.id || user.sub,
          name: user.name || user.displayName,
          email: user.email,
        }),
      )}`;

      console.log('Redirecting to:', redirectUrl);
      res.redirect(redirectUrl);
    } catch (error) {
      console.error('Google OAuth callback error:', error);
      console.error('Error stack:', error.stack);

      // Return a more detailed error response
      res.status(500).json({
        message: 'Google OAuth callback failed',
        error: error.message,
        details:
          process.env.NODE_ENV === 'development' ? error.stack : undefined,
      });
    }
  }

  @Public()
  @Get('github')
  @UseGuards(GitHubAuthGuard)
  @ApiOperation({ summary: 'Initiate GitHub OAuth login' })
  @ApiResponse({ status: 200, description: 'Redirects to GitHub OAuth' })
  async githubAuth() {
    // This endpoint initiates GitHub OAuth
    // The guard will handle the redirect to GitHub
  }

  @Public()
  @Get('github/status')
  @ApiOperation({ summary: 'Check GitHub OAuth status' })
  @ApiResponse({
    status: 200,
    description: 'GitHub OAuth configuration status',
  })
  async githubStatus() {
    try {
      const githubConfig = this.authService.getGitHubOAuthConfig();
      return {
        enabled: githubConfig.enabled,
        message: githubConfig.enabled
          ? 'GitHub OAuth is enabled'
          : 'GitHub OAuth is not configured',
      };
    } catch (error) {
      return { enabled: false, message: 'GitHub OAuth configuration error' };
    }
  }

  @Public()
  @Get('github/callback')
  @UseGuards(GitHubAuthGuard)
  @ApiOperation({ summary: 'GitHub OAuth callback' })
  @ApiResponse({
    status: 200,
    description: 'GitHub OAuth successful, returns tokens',
  })
  async githubCallback(@Req() req, @Res() res: Response) {
    try {
      console.log('GitHub callback received, req.user:', req.user);

      // The user object is attached by the GitHub strategy
      const user = req.user;

      if (!user) {
        console.error('No user object found in request');
        return res
          .status(401)
          .json({ message: 'GitHub authentication failed - no user data' });
      }

      console.log('Processing GitHub user:', user);

      // Use the new loginWithGitHub method for consistency
      const result = await this.authService.loginWithGitHub(user);

      console.log('GitHub login successful, tokens generated');

      // For development, you can redirect to frontend with tokens
      // For production, you might want to set cookies or handle differently
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
      const redirectUrl = `${frontendUrl}/auth/github/callback?token=${result.accessToken}&user=${encodeURIComponent(
        JSON.stringify({
          id: user.id || user.sub,
          name: user.name || user.displayName,
          email: user.email,
        }),
      )}`;

      console.log('Redirecting to:', redirectUrl);
      res.redirect(redirectUrl);
    } catch (error) {
      console.error('GitHub OAuth callback error:', error);
      console.error('Error stack:', error.stack);

      // Return a more detailed error response
      res.status(500).json({
        message: 'GitHub OAuth callback failed',
        error: error.message,
        details:
          process.env.NODE_ENV === 'development' ? error.stack : undefined,
      });
    }
  }
}
