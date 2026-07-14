import cors from '@fastify/cors';
import Fastify from 'fastify';
import { contratacoesRoutes } from './routes/contratacoes';

const app = Fastify({ logger: true });

async function main() {
  await app.register(cors, {
    origin: ['http://localhost:5173'],
    methods: ['GET', 'POST'],
  });

  await app.register(contratacoesRoutes);

  try {
    const host = process.env.HOST || 'localhost';
    await app.listen({ port: 3001, host });
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

main();
