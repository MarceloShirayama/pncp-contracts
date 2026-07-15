import cors from '@fastify/cors';
import Fastify from 'fastify';
import { contratacoesRoutes } from './routes/contratacoes';

const app = Fastify({ logger: true });

async function main() {
  const frontendPort = 5173;
  const networkIp = process.env.HOST || 'localhost';
  const allowedOrigins = ['http://localhost:5173'];

  if (networkIp !== 'localhost' && networkIp !== '127.0.0.1') {
    allowedOrigins.push(`http://${networkIp}:${frontendPort}`);
  }

  await app.register(cors, {
    origin: allowedOrigins,
    methods: ['GET', 'POST'],
  });

  await app.register(contratacoesRoutes);

  try {
    const host = process.env.HOST || '0.0.0.0';
    await app.listen({ port: 3001, host });
    app.log.info(`Server listening on ${host}:3001`);
    app.log.info(`CORS allowed origins: ${allowedOrigins.join(', ')}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

main();
