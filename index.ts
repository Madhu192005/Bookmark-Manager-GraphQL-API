import { createServer } from 'node:http';
import { createYoga } from 'graphql-yoga';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { resolvers } from './src/resolvers';

const typeDefs = readFileSync(join(__dirname, 'schema.graphql'), 'utf8');

const yoga = createYoga({
  schema: {
    typeDefs,
    resolvers
  }
});

const server = createServer(yoga);

server.listen(4000, () => {
  console.log('🚀 Server is running on http://localhost:4000/graphql');
});