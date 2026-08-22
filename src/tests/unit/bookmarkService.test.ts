import { describe, it, expect, mock, beforeEach } from 'bun:test';
import { bookmarkService } from '../../services/bookmarkService';
import { prisma } from '../../db';

// Mock the Prisma DB module
mock.module('../../db', () => ({
  prisma: {
    folder: {
      findUnique: mock(),
    },
    bookmark: {
      create: mock(),
    },
  },
}));

describe('Bookmark Service - Unit Tests', () => {
  beforeEach(() => {
    // Reset mocks before each test
    (prisma.folder.findUnique as ReturnType<typeof mock>).mockClear();
    (prisma.bookmark.create as ReturnType<typeof mock>).mockClear();
  });

  it('should create a bookmark successfully', async () => {
    // Arrange
    (prisma.folder.findUnique as ReturnType<typeof mock>).mockResolvedValue({ id: 'folder-1', name: 'Tech' });
    (prisma.bookmark.create as ReturnType<typeof mock>).mockResolvedValue({ id: 'bm-1', title: 'Google', url: 'https://google.com' });

    // Act
    const result = await bookmarkService.createBookmark('Google', 'https://google.com', [], 'folder-1');
    
    // Assert
    expect(result.id).toBe('bm-1');
    expect(prisma.folder.findUnique).toHaveBeenCalledTimes(1);
    expect(prisma.bookmark.create).toHaveBeenCalledTimes(1);
  });

  it('should throw an error if title is empty', async () => {
    expect(bookmarkService.createBookmark('   ', 'https://google.com', [], 'folder-1')).rejects.toThrow('Bookmark title cannot be empty');
  });

  it('should throw an error if url is invalid', async () => {
    expect(bookmarkService.createBookmark('Google', 'not-a-url', [], 'folder-1')).rejects.toThrow('Invalid URL format');
  });

  it('should throw an error if folder is not found', async () => {
    (prisma.folder.findUnique as ReturnType<typeof mock>).mockResolvedValue(null);

    expect(bookmarkService.createBookmark('Google', 'https://google.com', [], 'invalid-folder-id')).rejects.toThrow('Folder not found');
  });
});
