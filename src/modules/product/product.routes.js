import {
  createProduct,
  getProducts,
  updateProduct,
  deleteProduct,
  getProductById
} from './product.controller.js';

import { verifyToken } from '../../plugins/auth.js';

export default async function (fastify) {

  // 🔹 Common Product Schema
  const productSchema = {
    type: "object",
    properties: {
      id: { type: "number" },
      name: { type: "string" },
      description: { type: "string" },
      price: { type: "number" },
      stock: { type: "number" },
      imageUrl: { type: "string" },
      createdBy: { type: "number" },
      categoryId: { type: "number" },

      category: {
        type: "object",
        properties: {
          id: { type: "number" },
          name: { type: "string" }
        }
      },

      creator: {
        type: "object",
        properties: {
          id: { type: "number" },
          name: { type: "string" },
          role: { type: "string" }
        }
      }
    }
  };

  // 🔹 CREATE PRODUCT
  fastify.post('/', {
    preHandler: verifyToken,
    schema: {
      tags: ['Products'],
      body: {
        type: "object",
        required: ["name", "price", "stock", "categoryId"],
        properties: {
          name: { type: "string" },
          description: { type: "string" },
          price: { type: "number" },
          stock: { type: "number" },
          categoryId: { type: "number" },
          imageUrl: { type: "string" }
        }
      },
      response: {
        200: {
          type: "object",
          properties: {
            message: { type: "string" },
            product: productSchema
          }
        }
      }
    }
  }, createProduct);

  // 🔹 GET ALL PRODUCTS
  fastify.get('/', {
  preHandler: verifyToken,
  schema: {
    tags: ['Products'],

    // 🔥 ADD HERE
    querystring: {
      type: "object",
      properties: {
        page: { type: "number", default: 1 },
        limit: { type: "number", default: 10 },
        search: { type: "string" },
        categoryId: { type: "number" }
      }
    },

    response: {
      200: {
        type: "object",
        properties: {
          total: { type: "number" },
          page: { type: "number" },
          limit: { type: "number" },
          totalPages: { type: "number" },
          products: {
            type: "array",
            items: productSchema
          }
        }
      }
    }
  }
}, getProducts);

  // 🔹 GET PRODUCT BY ID
  fastify.get('/:id', {
    preHandler: verifyToken,
    schema: {
      tags: ['Products'],
      params: {
        type: "object",
        properties: {
          id: { type: "number" }
        }
      },
      response: {
        200: {
          type: "object",
          properties: {
            product: productSchema
          }
        }
      }
    }
  }, getProductById);

  // 🔹 UPDATE PRODUCT
  fastify.put('/:id', {
    preHandler: verifyToken,
    schema: {
      tags: ['Products'],
      params: {
        type: "object",
        properties: {
          id: { type: "number" }
        }
      },
      body: {
        type: "object",
        properties: {
          name: { type: "string" },
          description: { type: "string" },
          price: { type: "number" },
          stock: { type: "number" },
          categoryId: { type: "number" },
          imageUrl: { type: "string" }
        }
      },
      response: {
        200: {
          type: "object",
          properties: {
            message: { type: "string" },
            product: productSchema
          }
        }
      }
    }
  }, updateProduct);

  // 🔹 DELETE PRODUCT
  fastify.delete('/:id', {
    preHandler: verifyToken,
    schema: {
      tags: ['Products'],
      params: {
        type: "object",
        properties: {
          id: { type: "number" }
        }
      },
      response: {
        200: {
          type: "object",
          properties: {
            message: { type: "string" }
          }
        }
      }
    }
  }, deleteProduct);
}