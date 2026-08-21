import { prisma } from '../db';
import { GraphQLError } from 'graphql';

export const folderService = {
  async createFolder(name: string) {
    if (!name || name.trim() === '') {
      throw new GraphQLError('Folder name cannot be empty');
    }
    return prisma.folder.create({
      data: { name: name.trim() }
    });
  },

  async getFolders() {
    return prisma.folder.findMany();
  },

  async getFolderById(id: string) {
    return prisma.folder.findUnique({
      where: { id }
    });
  },

  async getBookmarksByFolderId(folderId: string) {
    return prisma.bookmark.findMany({
      where: { folderId }
    });
  }
};
