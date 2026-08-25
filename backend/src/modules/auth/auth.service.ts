import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { ConflictError, UnauthorizedError, NotFoundError } from '../../shared/errors/AppError';
import { AuthPayload } from '../../shared/middleware/authenticate';
import { authRepository, AuthRepository } from './auth.repository';
import { LoginDto, RegisterDto } from './auth.dto';

const BCRYPT_ROUNDS = 12;

export interface AuthTokens {
  accessToken: string;
  expiresIn: string;
}

export interface AuthResult {
  user: {
    id: number;
    email: string;
    name: string;
    createdAt: Date;
  };
  tokens: AuthTokens;
}

/**
 * Auth business logic: register, login, token issuance, profile lookup.
 * Depends on AuthRepository abstraction (injected for testability).
 */
export class AuthService {
  constructor(private readonly repo: AuthRepository = authRepository) {}

  async register(dto: RegisterDto): Promise<AuthResult> {
    const existing = await this.repo.findByEmail(dto.email);
    if (existing) {
      throw new ConflictError('An account with this email already exists');
    }

    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
    const user = await this.repo.create({
      email: dto.email,
      passwordHash,
      name: dto.name,
    });

    return this.buildAuthResult(user.id, user.email, user.name, user.createdAt);
  }

  async login(dto: LoginDto): Promise<AuthResult> {
    const user = await this.repo.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    return this.buildAuthResult(user.id, user.email, user.name, user.createdAt);
  }

  async getProfile(userId: number) {
    const user = await this.repo.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }
    return user.toPublicJSON();
  }

  private buildAuthResult(
    userId: number,
    email: string,
    name: string,
    createdAt: Date,
  ): AuthResult {
    const payload: AuthPayload = { userId, email };
    const accessToken = jwt.sign(payload, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRES_IN,
    } as jwt.SignOptions);

    return {
      user: { id: userId, email, name, createdAt },
      tokens: {
        accessToken,
        expiresIn: env.JWT_EXPIRES_IN,
      },
    };
  }
}

export const authService = new AuthService();
