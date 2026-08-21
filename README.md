# Bookmark Manager GraphQL API

A robust, type-safe GraphQL API for managing folders and bookmarks, built as a production-minded solution.

## Tech Stack
- **Runtime:** Bun
- **Language:** TypeScript (strict mode, no `any`)
- **API:** GraphQL Yoga (Schema-first approach)
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Testing:** Bun's native test runner (`bun:test`)
- **Infrastructure:** Docker Compose

## Features
- Folder Management (Create, List, Fetch with nested bookmarks)
- Bookmark Management (Create, Update, Delete)
- Move bookmarks between folders
- Cursor-based Pagination for bookmarks
- Case-insensitive Title Search for bookmarks
- Input validation with meaningful GraphQL errors

## Prerequisites
- [Bun](https://bun.sh/) (v1.0+)
- [Docker](https://www.docker.com/) & Docker Compose

## Setup

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd bookmark-manager
   ```

2. **Install dependencies:**
   ```bash
   bun install
   ```

## Environment Variables
The project requires a `.env` file at the root. (One is provided with defaults for local development).
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/bookmark_manager?schema=public"
```

## Database
Start the PostgreSQL database using Docker Compose:
```bash
docker compose up -d
```

## Prisma Migrations
Generate the Prisma client and apply the initial database migrations:
```bash
bunx prisma migrate dev --name init
```

## Running the Application
Start the development server:
```bash
bun run index.ts
```
The GraphQL Yoga IDE will be available at: `http://localhost:4000/graphql`

## Running Tests
Tests are divided into unit tests and integration tests.
*Note: Ensure Docker PostgreSQL is running for the integration tests.*

```bash
# Run all tests
bun test
```

## GraphQL API

### Queries
- `folders`: Returns a list of all folders.
- `folder(id: ID!)`: Returns a single folder and its nested bookmarks.
- `bookmarks(folderId: ID, search: String, take: Int, cursor: String)`: Returns paginated bookmarks.

### Mutations
- `createFolder(name: String!)`
- `createBookmark(title: String!, url: String!, tags: [String!]!, folderId: ID!)`
- `updateBookmark(id: ID!, title: String, url: String, tags: [String!])`
- `deleteBookmark(id: ID!)`
- `moveBookmark(id: ID!, folderId: ID!)`

## Pagination
Pagination uses a **cursor-based** approach via Prisma's `skip` and `take`. 
When querying `bookmarks`, you receive a `BookmarkConnection` containing `edges` (with cursors and nodes) and `pageInfo` (`hasNextPage`, `endCursor`).
Pass the `endCursor` into the subsequent request's `cursor` argument to fetch the next page.

## Validation & Errors
Input validation ensures data integrity:
- URLs must be properly formatted.
- Bookmark titles and Folder names cannot be empty or whitespace-only.
- Non-existent references (e.g., moving a bookmark to a deleted folder) are caught.
All validation failures return a formatted `GraphQLError` rather than generic 500 HTTP exceptions.

## How I'd Extend This
If this were to evolve into a larger production system, I would consider:
1. **Authentication & Authorization**: Implementing JWT-based auth to isolate user workspaces.
2. **Caching**: Adding Redis to cache heavily accessed folders or public bookmarks.
3. **Search Improvements**: Using PostgreSQL Full-Text Search (tsvector) or ElasticSearch rather than simple substring matching.
4. **Observability**: Integrating OpenTelemetry or Datadog for tracing resolver execution times and database query performance.
5. **API Versioning**: Evolving the schema safely without breaking existing mobile or web clients.

## Design Decisions
- **Layered Architecture**: I separated the application into Resolvers ➡️ Services ➡️ Prisma. This avoids bloated resolvers and makes business logic highly testable.
- **Strict Typing without `any`**: Leveraged Prisma's generated types (e.g., `Prisma.BookmarkWhereInput`) to dynamically build queries while satisfying the strict TypeScript constraints.
- **Test Strategy**: Grouped testing into fast, mocked Unit tests (for validation and isolated logic) and an Integration test (for asserting real database behavior).
