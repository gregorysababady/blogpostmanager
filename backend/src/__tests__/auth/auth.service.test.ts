import { ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { compare, hash } from 'bcryptjs';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthService } from '../../auth/auth.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';

// Simulate prisma and jwt calls
const prismaMock = {
  user: {
    findUnique: vi.fn(),
    create: vi.fn(),
  },
};

const jwtMock = {
  sign: vi.fn(),
};

const EMAIL = 'test@example.com';
const PASSWORD = 'any-test-user-should-know';

describe('AuthService', () => {
  let service: AuthService;
  let storedUser: {
    id: string;
    email: string;
    passwordHash: string;
    createdAt: Date;
    updatedAt: Date;
  };

  // Hash once for the whole file: bcrypt is slow on purpose
  beforeAll(async () => {
    storedUser = {
      id: 'user-1',
      email: EMAIL,
      passwordHash: await hash(PASSWORD, 4),
      createdAt: new Date('2026-01-01'),
      updatedAt: new Date('2026-01-01'),
    };
  });

  beforeEach(async () => {
    vi.resetAllMocks();

    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: JwtService, useValue: jwtMock },
      ],
    }).compile();

    service = moduleRef.get(AuthService);
  });

  // ─── register ───
  describe('register', () => {
    const dto = { email: EMAIL, password: PASSWORD };

    it('hashes the password before storing the user', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);
      prismaMock.user.create.mockResolvedValue({ id: 'user-1', email: EMAIL });

      await service.register(dto);

      const { data } = prismaMock.user.create.mock.calls[0][0];
      expect(data.passwordHash).not.toBe(PASSWORD);
      await expect(compare(PASSWORD, data.passwordHash)).resolves.toBe(true);
    });

    it('normalizes the email (trim + lowercase)', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);
      prismaMock.user.create.mockResolvedValue({ id: 'user-1', email: EMAIL });

      await service.register({
        email: '  Test@Example.COM ',
        password: PASSWORD,
      });

      expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
        where: { email: EMAIL },
      });
      expect(prismaMock.user.create.mock.calls[0][0].data.email).toBe(EMAIL);
    });

    it('never returns the password hash', async () => {
      const created = { id: 'user-1', email: EMAIL, createdAt: new Date() };
      prismaMock.user.findUnique.mockResolvedValue(null);
      prismaMock.user.create.mockResolvedValue(created);

      const result = await service.register(dto);

      expect(prismaMock.user.create).toHaveBeenCalledWith(
        expect.objectContaining({
          select: { id: true, email: true, createdAt: true },
        }),
      );
      expect(result).not.toHaveProperty('passwordHash');
    });

    it('throws ConflictException when the email is already used', async () => {
      prismaMock.user.findUnique.mockResolvedValue(storedUser);

      await expect(service.register(dto)).rejects.toThrow(ConflictException);
      expect(prismaMock.user.create).not.toHaveBeenCalled();
    });
  });

  // ─── validateUser ───
  describe('validateUser', () => {
    it('returns the user without the password hash when credentials are valid', async () => {
      prismaMock.user.findUnique.mockResolvedValue(storedUser);

      const result = await service.validateUser(EMAIL, PASSWORD);

      expect(result).toEqual({ id: storedUser.id, email: storedUser.email });
    });

    it('returns null when the password is wrong', async () => {
      prismaMock.user.findUnique.mockResolvedValue(storedUser);

      await expect(
        service.validateUser(EMAIL, 'wrong-password'),
      ).resolves.toBeNull();
    });

    it('returns null when the email is unknown', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);

      await expect(
        service.validateUser('nobody@example.com', PASSWORD),
      ).resolves.toBeNull();
    });
  });

  // ─── login ───
  describe('login', () => {
    it('returns an access token signed with the user id and email', () => {
      jwtMock.sign.mockReturnValue('signed.jwt.token');

      const result = service.login({ id: 'user-1', email: EMAIL });

      expect(jwtMock.sign).toHaveBeenCalledWith({
        sub: 'user-1',
        email: EMAIL,
      });
      expect(result).toEqual({ accessToken: 'signed.jwt.token' });
    });
  });
});
