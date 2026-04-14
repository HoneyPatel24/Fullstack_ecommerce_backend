import 'dotenv/config';
import Fastify from 'fastify';
import routes from '../ecommerce-backend/src/routes/index.js';

import swagger from '@fastify/swagger';
import swaggerUI from '@fastify/swagger-ui';

const app = Fastify({ logger: true });

// ✅ 1. Register Swagger FIRST
await app.register(swagger, {
  openapi: {
    info: {
      title: 'E-commerce API',
      version: '1.0.0',
    },

    // 🔥 ADD THIS BLOCK
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },

    // 🔥 APPLY GLOBALLY
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
});

// ✅ 2. Register Swagger UI
await app.register(swaggerUI, {
  routePrefix: '/docs',
});

// ✅ 3. Register routes AFTER
app.register(routes);

// ✅ 4. Start server
const start = async () => {
  try {
    await app.listen({ port: 3000 });
    console.log(`Server running on http://localhost:3000`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();