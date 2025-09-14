import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../admin/user/entities/user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Role } from '../admin/role/entities/role.entity';
import { LookupDetail } from '../admin/LockUp/entities/lookup_details.entity';
import { AuthResponse } from './dto/auth-response.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(LookupDetail)
    private readonly lookupDetailRepository: Repository<LookupDetail>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(registerDto: RegisterDto): Promise<AuthResponse> {
    // Check if user exists before processing image
    const existingUser = await this.userRepository.findOne({
      where: { email: registerDto.email },
    });
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 10);

    // Assign default role 'user'
    const defaultRole = await this.roleRepository.findOne({
      where: { name: 'user' },
    });
    if (!defaultRole) {
      throw new ConflictException('Default role not found');
    }

    // Validate gender_id
    let gender: LookupDetail | undefined = undefined;
    if (registerDto.gender_id) {
      const foundGender = await this.lookupDetailRepository.findOne({
        where: { id: registerDto.gender_id },
      });
      if (!foundGender) throw new ConflictException('Invalid gender_id');
      gender = foundGender;
    }

    // Validate nationality_id
    let nationality: LookupDetail | undefined = undefined;
    if (registerDto.nationality_id) {
      const foundNationality = await this.lookupDetailRepository.findOne({
        where: { id: registerDto.nationality_id },
      });
      if (!foundNationality)
        throw new ConflictException('Invalid nationality_id');
      nationality = foundNationality;
    }

    // Accept user_img as base64 string from DTO
    let user_img: string | undefined = undefined;
    if (registerDto.user_img) {
      // Optionally, validate base64 format here
      user_img = registerDto.user_img;
    }

    const savedUser = await this.userRepository.save({
      ...registerDto,
      password: hashedPassword,
      roles: [defaultRole],
      user_img,
      gender,
      nationality,
    });
    return {
      id: savedUser.id,
      name: savedUser.name,
      email: savedUser.email,
      user_img: savedUser.user_img,
      gender_id: savedUser.gender?.id,
      nationality_id: savedUser.nationality?.id,
      roles: savedUser.roles?.map((r) => r.name) || [],
    };
  }

  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.userRepository.findOne({
      where: { email },
      relations: ['roles'],
    });
    if (!user) return null;
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) return null;
    return user;
  }

  async login(loginDto: LoginDto): Promise<{
    accessToken: string;
    refreshToken: string;
    user: AuthResponse;
  }> {
    const user = await this.validateUser(loginDto.email, loginDto.password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const tokens = this.generateTokens(user);
    // Build user object as in register
    const userObj: AuthResponse = {
      id: user.id,
      name: user.name,
      email: user.email,
      user_img: user.user_img,
      gender_id: user.gender?.id,
      nationality_id: user.nationality?.id,
      roles: user.roles?.map((r) => r.name) || [],
    };
    return { ...tokens, user: userObj };
  }

  generateTokens(user: User): { accessToken: string; refreshToken: string } {
    const payload = {
      sub: user.id,
      email: user.email,
      tokenVersion: user.tokenVersion,
    };
    const accessToken = this.jwtService.sign(payload, { expiresIn: '15m' });
    const refreshToken = this.jwtService.sign(payload, { expiresIn: '7d' });
    return { accessToken, refreshToken };
  }

  async logout(userId: number): Promise<void> {
    await this.userRepository.increment({ id: userId }, 'tokenVersion', 1);
  }

  async refresh(
    refreshToken: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    try {
      const secret = this.configService.get<string>('JWT_SECRET');
      const payload = this.jwtService.verify(refreshToken, { secret });
      console.log('Refresh token payload:', payload);
      const user = await this.userRepository.findOne({
        where: { id: payload.sub },
      });
      if (!user) {
        console.error('User not found for id:', payload.sub);
        throw new UnauthorizedException('Invalid refresh token');
      }
      if (user.tokenVersion !== payload.tokenVersion) {
        console.error('Token version mismatch:', {
          token: payload.tokenVersion,
          db: user.tokenVersion,
        });
        throw new UnauthorizedException('Invalid refresh token');
      }
      return this.generateTokens(user);
    } catch (e) {
      console.error('Refresh token error:', e);
      throw new UnauthorizedException('Invalid refresh token');
    }
  }
  async validateGoogleUser(googleProfile: any) {
    console.log('=== GOOGLE PROFILE DEBUG ===');
    console.log('Profile type:', typeof googleProfile);
    console.log('Profile keys:', Object.keys(googleProfile || {}));
    console.log('Full Google Profile:', JSON.stringify(googleProfile, null, 2));
    console.log('=== END DEBUG ===');

    // Handle case where profile might be null/undefined
    if (!googleProfile) {
      throw new Error('Google profile is null or undefined');
    }

    // Try different possible profile structures
    let email: string = googleProfile._json.email;
    let name: string = googleProfile._json.name;
    let photo: string = googleProfile._json.picture;

    // Check if user already exists
    const existingUser = await this.userRepository.findOne({
      where: { email },
      relations: ['roles'],
    });

    if (existingUser) {
      console.log('Existing user found:', existingUser.email);
      // User exists, return existing user
      return existingUser;
    }

    console.log('Creating new user from Google profile');

    // Create new user from Google profile
    const defaultRole = await this.roleRepository.findOne({
      where: { name: 'user' },
    });

    if (!defaultRole) {
      throw new ConflictException('Default role not found');
    }

    // Create user data for Google OAuth user
    const googleUserData = {
      name: name,
      email: email,
      user_img: photo || '',
      password: '', // Empty password for Google users
      roles: [defaultRole],
    };

    console.log('Saving new Google user:', googleUserData);

    const savedUser = await this.userRepository.save(googleUserData);
    console.log('New Google user saved:', savedUser.id);

    return savedUser;
  }

  async loginWithGoogle(googleProfile: any): Promise<{
    accessToken: string;
    refreshToken: string;
    user: AuthResponse;
  }> {
    // Validate or create Google user
    const user = googleProfile;

    // Generate tokens
    const tokens = this.generateTokens(user);

    // Build user response object
    const userResponse: AuthResponse = {
      id: user.id,
      name: user.name,
      email: user.email,
      user_img: user.user_img,
      gender_id: user.gender?.id,
      nationality_id: user.nationality?.id,
      roles: user.roles?.map((r) => r.name) || [],
    };

    return { ...tokens, user: userResponse };
  }

  getGoogleOAuthConfig() {
    return this.configService.get('googleOAuth');
  }

  async validateGitHubUser(githubProfile: any) {
    console.log('=== GITHUB PROFILE DEBUG ===');
    console.log('Profile type:', typeof githubProfile);
    console.log('Profile keys:', Object.keys(githubProfile || {}));
    console.log('Full GitHub Profile:', JSON.stringify(githubProfile, null, 2));
    console.log('=== END DEBUG ===');

    if (!githubProfile) {
      throw new Error('GitHub profile is null or undefined');
    }

    // Extract user information from GitHub profile
    let email: string;
    let name: string;
    let photo: string;

    // GitHub profile structure
    if (githubProfile.emails && githubProfile.emails.length > 0) {
      email = githubProfile.emails[0].value;
    } else {
      throw new Error('No email found in GitHub profile');
    }

    // Use display name or username as fallback
    name = githubProfile.displayName || githubProfile.username || 'GitHub User';

    // Get profile photo
    if (githubProfile.photos && githubProfile.photos.length > 0) {
      photo = githubProfile.photos[0].value;
    }

    // Check if user already exists
    const existingUser = await this.userRepository.findOne({
      where: { email },
      relations: ['roles'],
    });

    if (existingUser) {
      console.log('Existing GitHub user found:', existingUser.email);
      return existingUser;
    }

    console.log('Creating new user from GitHub profile');

    // Create new user from GitHub profile
    const defaultRole = await this.roleRepository.findOne({
      where: { name: 'user' },
    });

    if (!defaultRole) {
      throw new ConflictException('Default role not found');
    }

    // Create user data for GitHub OAuth user
    const githubUserData = {
      name: name,
      email: email,
      user_img: photo || '',
      password: '', // Empty password for GitHub users
      roles: [defaultRole],
    };

    console.log('Saving new GitHub user:', githubUserData);

    const savedUser = await this.userRepository.save(githubUserData);
    console.log('New GitHub user saved:', savedUser.id);

    return savedUser;
  }

  async loginWithGitHub(githubProfile: any): Promise<{
    accessToken: string;
    refreshToken: string;
    user: AuthResponse;
  }> {
    // Validate or create GitHub user
    const user = githubProfile;

    // Generate tokens
    const tokens = this.generateTokens(user);

    // Build user response object
    const userResponse: AuthResponse = {
      id: user.id,
      name: user.name,
      email: user.email,
      user_img: user.user_img,
      gender_id: user.gender?.id,
      nationality_id: user.nationality?.id,
      roles: user.roles?.map((r) => r.name) || [],
    };

    return { ...tokens, user: userResponse };
  }

  getGitHubOAuthConfig() {
    return this.configService.get('githubOAuth');
  }
}
