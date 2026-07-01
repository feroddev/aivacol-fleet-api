import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let usersService: jest.Mocked<Pick<UsersService, 'findByNickname'>>;
  let jwtService: jest.Mocked<Pick<JwtService, 'signAsync'>>;

  beforeEach(() => {
    usersService = {
      findByNickname: jest.fn(),
    };
    jwtService = {
      signAsync: jest.fn(),
    };
    service = new AuthService(
      usersService as UsersService,
      jwtService as JwtService,
    );
  });

  it('should return a bearer token when credentials are valid', async () => {
    const passwordHash = await bcrypt.hash('password', 10);
    usersService.findByNickname.mockResolvedValue({
      id: 'user-id',
      nickname: 'aivacol',
      passwordHash,
    } as never);
    jwtService.signAsync.mockResolvedValue('jwt-token');

    await expect(
      service.login({ nickname: 'aivacol', password: 'password' }),
    ).resolves.toEqual({
      accessToken: 'jwt-token',
      tokenType: 'Bearer',
    });
  });

  it('should reject login when the user does not exist', async () => {
    usersService.findByNickname.mockResolvedValue(null);

    await expect(
      service.login({ nickname: 'missing', password: 'password' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('should reject login when the password is invalid', async () => {
    const passwordHash = await bcrypt.hash('password', 10);
    usersService.findByNickname.mockResolvedValue({
      id: 'user-id',
      nickname: 'aivacol',
      passwordHash,
    } as never);

    await expect(
      service.login({ nickname: 'aivacol', password: 'wrong' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
