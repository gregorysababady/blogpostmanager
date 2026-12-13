import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../../prisma/prisma.service.js';
import { PostsService } from '../../posts/posts.service.js';

// Simulate a prisma call
const prismaMock = {
  post: {
    create: vi.fn(),
    findMany: vi.fn(),
    findUnique: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
};

const AUTHOR_ID = 'test-author';
const OTHER_USER_ID = 'test-user';

const post = {
  id: 'post-1',
  title: 'Hello',
  content: 'World',
  authorId: AUTHOR_ID,
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
};

describe('PostsService', () => {
  let service: PostsService;

  beforeEach(async () => {
    vi.resetAllMocks();

    const moduleRef = await Test.createTestingModule({
      providers: [
        PostsService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = moduleRef.get(PostsService);
  });

  // ─── create ───
  describe('create', () => {
    it('creates a post linked to its author', async () => {
      const dto = { title: 'Hello', content: 'World' };
      prismaMock.post.create.mockResolvedValue(post);

      const result = await service.create(dto, AUTHOR_ID);

      expect(prismaMock.post.create).toHaveBeenCalledWith({
        data: { ...dto, authorId: AUTHOR_ID },
      });
      expect(result).toEqual(post);
    });
  });

  // ─── findAll ───
  describe('findAll', () => {
    it('returns posts ordered from newest to oldest', async () => {
      prismaMock.post.findMany.mockResolvedValue([post]);

      const result = await service.findAll();

      expect(prismaMock.post.findMany).toHaveBeenCalledWith({
        orderBy: { createdAt: 'desc' },
      });
      expect(result).toEqual([post]);
    });

    it('returns an empty array when there are no posts', async () => {
      prismaMock.post.findMany.mockResolvedValue([]);

      await expect(service.findAll()).resolves.toEqual([]);
    });
  });

  // ─── findOne ───
  describe('findOne', () => {
    it('returns the post when it exists', async () => {
      prismaMock.post.findUnique.mockResolvedValue(post);

      const result = await service.findOne(post.id);

      expect(prismaMock.post.findUnique).toHaveBeenCalledWith({
        where: { id: post.id },
      });
      expect(result).toEqual(post);
    });

    it('throws NotFoundException when the post does not exist', async () => {
      prismaMock.post.findUnique.mockResolvedValue(null);

      await expect(service.findOne('missing')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  // ─── update ───
  describe('update', () => {
    const dto = { title: 'Updated title' };

    it('updates the post when the user is the author', async () => {
      const updated = { ...post, ...dto };
      prismaMock.post.findUnique.mockResolvedValue(post);
      prismaMock.post.update.mockResolvedValue(updated);

      const result = await service.update(post.id, dto, AUTHOR_ID);

      expect(prismaMock.post.update).toHaveBeenCalledWith({
        where: { id: post.id },
        data: dto,
      });
      expect(result).toEqual(updated);
    });

    it('throws NotFoundException when the post does not exist', async () => {
      prismaMock.post.findUnique.mockResolvedValue(null);

      await expect(service.update('missing', dto, AUTHOR_ID)).rejects.toThrow(
        NotFoundException,
      );
      expect(prismaMock.post.update).not.toHaveBeenCalled();
    });

    it('throws ForbiddenException when the user is not the author', async () => {
      prismaMock.post.findUnique.mockResolvedValue(post);

      await expect(service.update(post.id, dto, OTHER_USER_ID)).rejects.toThrow(
        ForbiddenException,
      );
      expect(prismaMock.post.update).not.toHaveBeenCalled();
    });
  });

  // ─── remove ───
  describe('remove', () => {
    it('deletes the post when the user is the author', async () => {
      prismaMock.post.findUnique.mockResolvedValue(post);
      prismaMock.post.delete.mockResolvedValue(post);

      await service.remove(post.id, AUTHOR_ID);

      expect(prismaMock.post.delete).toHaveBeenCalledWith({
        where: { id: post.id },
      });
    });

    it('throws NotFoundException when the post does not exist', async () => {
      prismaMock.post.findUnique.mockResolvedValue(null);

      await expect(service.remove('missing', AUTHOR_ID)).rejects.toThrow(
        NotFoundException,
      );
      expect(prismaMock.post.delete).not.toHaveBeenCalled();
    });

    it('throws ForbiddenException when the user is not the author', async () => {
      prismaMock.post.findUnique.mockResolvedValue(post);

      await expect(service.remove(post.id, OTHER_USER_ID)).rejects.toThrow(
        ForbiddenException,
      );
      expect(prismaMock.post.delete).not.toHaveBeenCalled();
    });
  });
});
