import { register, login, refreshTokenHandler,logout } from "./auth.controller.js";

export default async function (fastify) {
  fastify.post(
    "/register",
    {
      schema: {
        description: "Register a new user",
        tags: ["Login/Register/Logout"],
        body: {
          type: "object",
          required: ["name", "email", "password"],
          properties: {
            name: { type: "string" },
            email: { type: "string" },
            password: { type: "string" },
            role: { type: "string", enum: ["SUB_ADMIN", "USER","SUPER_ADMIN"] },
          },
        },
      },
    },
    register,
  );

  fastify.post(
    "/login",
    {
      schema: {
        description: "Login user",
        tags: ["Login/Register/Logout"],
        body: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: { type: "string" },
            password: { type: "string" },
          },
        },
      },
    },
    login,
  );

  fastify.post(
    "/refresh-token",
    {
      schema: {
        description: "Refresh access token",
        tags: ["Login/Register/Logout"],
        body: {
          type: "object",
          required: ["refreshToken"],
          properties: {
            refreshToken: { type: "string" },
          },
        },
      },
    },
    refreshTokenHandler,
  );


fastify.post('/logout', {
  schema: {
    tags: ['Login/Register/Logout'],

    body: {
      type: 'object',
      required: ['refreshToken'],
      properties: {
        refreshToken: {
          type: 'string',
          examples: ['your-refresh-token-here'], // ✅ FIXED
        },
      },
    },

    response: {
      200: {
        type: 'object',
        properties: {
          message: {
            type: 'string',
            examples: ['Logout successful'], // ✅ FIXED
          },
        },
      },
    },
  },
}, logout);


}
