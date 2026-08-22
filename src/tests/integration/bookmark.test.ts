import { describe, it, expect } from 'bun:test';
import { prisma } from '../../db';
import { folderService } from '../../services/folderService';
import { bookmarkService } from '../../services/bookmarkService';

describe('Bookmark API - PostgreSQL Integration Test', () => {
  it('should create a folder, add a bookmark, and verify in PostgreSQL', async () => {
    // 1. Create a Folder
    const folder = await folderService.createFolder('Integration Test Folder');
    expect(folder.id).toBeDefined();
    expect(folder.name).toBe('Integration Test Folder');

    // 2. Create a Bookmark
    const bookmark = await bookmarkService.createBookmark(
      'Prisma Integration Test',
      'https://prisma.io',
      ['test', 'db'],
      folder.id
    );
    expect(bookmark.id).toBeDefined();
    expect(bookmark.folderId).toBe(folder.id);

    // 3. Query PostgreSQL directly to verify it persisted
    const dbBookmark = await prisma.bookmark.findUnique({ where: { id: bookmark.id } });
    expect(dbBookmark).toBeDefined();
    expect(dbBookmark?.title).toBe('Prisma Integration Test');
    expect(dbBookmark?.url).toBe('https://prisma.io');

    // Cleanup: Delete Bookmark then Folder
    await prisma.bookmark.delete({ where: { id: bookmark.id } });
    await prisma.folder.delete({ where: { id: folder.id } });
  });
});
