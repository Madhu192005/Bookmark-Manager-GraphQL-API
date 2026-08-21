import { createServer } from 'node:http';
import { createYoga, createSchema } from 'graphql-yoga';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { resolvers } from './src/resolvers';

const typeDefs = readFileSync(join(__dirname, 'schema.graphql'), 'utf8');

const yoga = createYoga({
  schema: createSchema({
    typeDefs,
    resolvers
  })
});

const server = createServer(yoga);
const PORT = Number(process.env.PORT) || 4000;

server.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}/graphql`);
});