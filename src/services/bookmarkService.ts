import { prisma } from '../db';
import { GraphQLError } from 'graphql';
import type { Prisma } from '@prisma/client';

export function isValidUrl(string: string) {
  try {
    new URL(string);
    return true;
  } catch (err) {
    return false;
  }
}

export const bookmarkService = {
  async createBookmark(title: string, url: string, tags: string[], folderId: string) {
    if (!title || title.trim() === '') {
      throw new GraphQLError('Bookmark title cannot be empty');
    }
    if (!isValidUrl(url)) {
      throw new GraphQLError('Invalid URL format');
    }

    const folder = await prisma.folder.findUnique({ where: { id: folderId } });
    if (!folder) {
      throw new GraphQLError('Folder not found');
    }

    return prisma.bookmark.create({
      data: {
        title: title.trim(),
        url,
        tags,
        folderId
      }
    });
  },

  async updateBookmark(id: string, title?: string, url?: string, tags?: string[]) {
    if (title !== undefined && (!title || title.trim() === '')) {
      throw new GraphQLError('Bookmark title cannot be empty');
    }
    if (url !== undefined && !isValidUrl(url)) {
      throw new GraphQLError('Invalid URL format');
    }

    const bookmark = await prisma.bookmark.findUnique({ where: { id } });
    if (!bookmark) {
      throw new GraphQLError('Bookmark not found');
    }

    return prisma.bookmark.update({
      where: { id },
      data: {
        ...(title !== undefined && { title: title.trim() }),
        ...(url !== undefined && { url }),
        ...(tags !== undefined && { tags })
      }
    });
  },

  async deleteBookmark(id: string) {
    const bookmark = await prisma.bookmark.findUnique({ where: { id } });
    if (!bookmark) {
      throw new GraphQLError('Bookmark not found');
    }

    await prisma.bookmark.delete({ where: { id } });
    return true;
  },

  async moveBookmark(id: string, folderId: string) {
    const bookmark = await prisma.bookmark.findUnique({ where: { id } });
    if (!bookmark) {
      throw new GraphQLError('Bookmark not found');
    }

    const folder = await prisma.folder.findUnique({ where: { id: folderId } });
    if (!folder) {
      throw new GraphQLError('Destination folder not found');
    }

    return prisma.bookmark.update({
      where: { id },
      data: { folderId }
    });
  },

  async getBookmarks(folderId?: string, search?: string, take?: number, cursor?: string) {
    const takeAmount = take || 10;
    
    const whereCondition: Prisma.BookmarkWhereInput = {};
    if (folderId) {
      whereCondition.folderId = folderId;
    }
    if (search) {
      whereCondition.title = {
        contains: search,
        mode: 'insensitive'
      };
    }

    const bookmarks = await prisma.bookmark.findMany({
      where: whereCondition,
      take: takeAmount + 1,
      skip: cursor ? 1 : 0,
      cursor: cursor ? { id: cursor } : undefined,
      orderBy: { createdAt: 'desc' }
    });

    const hasNextPage = bookmarks.length > takeAmount;
    const nodes = hasNextPage ? bookmarks.slice(0, takeAmount) : bookmarks;
    
    return {
      edges: nodes.map(node => ({
        cursor: node.id,
        node
      })),
      pageInfo: {
        hasNextPage,
        endCursor: nodes.length > 0 && nodes[nodes.length - 1] ? nodes[nodes.length - 1]!.id : null
      }
    };
  },
  
  async getFolderByBookmarkId(bookmarkId: string) {
     const bookmark = await prisma.bookmark.findUnique({ where: { id: bookmarkId }, include: { folder: true } });
     return bookmark?.folder;
  }
};
