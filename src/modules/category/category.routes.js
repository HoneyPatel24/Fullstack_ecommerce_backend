import {
  createCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
} from "./category.controller.js";

import { verifyToken } from "../../plugins/auth.js";

export default async function (fastify) {
  // 🔐 Only Admins can create/update/delete
  fastify.post("/", {
    schema: {
      tags: ["Category"],
      body: {
        type: "object",
        required: ["name"],
        properties: {
          name: { type: "string" }
        }
      },
      response: {
        200: {
          type: "object",
          properties: {
            message: { type: "string" },
            data: {
              type: "object",
              properties: {
                id: { type: "number" },
                name: { type: "string" }
              }
            }
          }
        }
      }
    }
  }, createCategory);

  fastify.put("/:id", { preHandler: verifyToken }, updateCategory);
  fastify.delete("/:id", { preHandler: verifyToken }, deleteCategory);

  // 🌍 Public APIs
 fastify.get("/", {
    schema: {
      tags: ["Category"]
    }
  }, getCategories);
  
  fastify.get("/:id", getCategoryById);
}