import { folderService } from '../services/folderService';
import { bookmarkService } from '../services/bookmarkService';

export const resolvers = {
  Query: {
    folders: () => folderService.getFolders(),
    folder: (_parent: unknown, args: { id: string }) => folderService.getFolderById(args.id),
    bookmarks: (_parent: unknown, args: { folderId?: string, search?: string, take?: number, cursor?: string }) => 
      bookmarkService.getBookmarks(args.folderId, args.search, args.take, args.cursor),
  },
  Mutation: {
    createFolder: (_parent: unknown, args: { name: string }) => folderService.createFolder(args.name),
    createBookmark: (_parent: unknown, args: { title: string, url: string, tags: string[], folderId: string }) => 
      bookmarkService.createBookmark(args.title, args.url, args.tags, args.folderId),
    updateBookmark: (_parent: unknown, args: { id: string, title?: string, url?: string, tags?: string[] }) =>
      bookmarkService.updateBookmark(args.id, args.title, args.url, args.tags),
    deleteBookmark: (_parent: unknown, args: { id: string }) => bookmarkService.deleteBookmark(args.id),
    moveBookmark: (_parent: unknown, args: { id: string, folderId: string }) => bookmarkService.moveBookmark(args.id, args.folderId)
  },
  Folder: {
    bookmarks: (parent: { id: string }) => folderService.getBookmarksByFolderId(parent.id)
  },
  Bookmark: {
    folder: (parent: { id: string }) => bookmarkService.getFolderByBookmarkId(parent.id)
  }
};
