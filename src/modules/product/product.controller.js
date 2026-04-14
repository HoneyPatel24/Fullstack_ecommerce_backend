import prisma from '../../config/prisma.js';

export const createProduct = async (req, reply) => {
  try {
    const { name, description, price, stock, categoryId, imageUrl } = req.body;

    const userId = req.user.id; // from JWT middleware

    const product = await prisma.product.create({
      data: {
        name,
        description,
        price,
        stock,
        categoryId,
        imageUrl,
        createdBy: userId, // 🔥 IMPORTANT
      },
    });

    return reply.send({
      message: "Product created",
      product,
    });

  } catch (error) {
    console.log("CREATE PRODUCT ERROR 👉", error);
    return reply.status(500).send({
      message: "Error creating product",
      error: error.message,
    });
  }
};

export const getProducts = async (req, reply) => {
  try {
    const user = req.user;

    // 🔹 Query params
    const {
      page = 1,
      limit = 10,
      search = "",
      categoryId
    } = req.query;

    const skip = (page - 1) * limit;

    // 🔹 Base where condition
    let whereCondition = {};

    // ✅ Role-based filter
    if (user.role === "SUB_ADMIN") {
      whereCondition.createdBy = user.id;
    } else if (
      user.role !== "SUPER_ADMIN" &&
      user.role !== "USER"
    ) {
      return reply.status(403).send({
        message: "Not authorized",
      });
    }

    // 🔹 Filter by categoryId
    if (categoryId) {
      whereCondition.categoryId = Number(categoryId);
    }

    // 🔹 Search by product name OR category name
    if (search) {
      whereCondition.OR = [
        {
          name: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          category: {
            name: {
              contains: search,
              mode: "insensitive",
            },
          },
        },
      ];
    }

    // 🔹 Fetch products
    const products = await prisma.product.findMany({
      where: whereCondition,
      skip: Number(skip),
      take: Number(limit),
      include: {
        category: true,
        creator: {
          select: { id: true, name: true, role: true },
        },
      },
      orderBy: {
        id: "desc",
      },
    });

    // 🔹 Total count (for pagination)
    const total = await prisma.product.count({
      where: whereCondition,
    });

    return reply.send({
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
      products,
    });

  } catch (error) {
    console.log("GET PRODUCTS ERROR 👉", error);
    return reply.status(500).send({
      message: "Error fetching products",
      error: error.message,
    });
  }
};

export const getProductById = async (req, reply) => {
  try {
    const { id } = req.params;
    const product = await prisma.product.findUnique({
      where: { id: Number(id) },
      include: {
        category: true,
        creator: {
          select: { name: true, role: true }
        }
      }
    });

    if (!product) {
      return reply.status(404).send({ message: "Product not found" });
    }

    return reply.send({ product });
  } catch (error) {
    return reply.status(500).send({
      message: "Error fetching product",
      error: error.message
    });
  }
};


export const updateProduct = async (req, reply) => {
  try {
    const { id } = req.params;
    const user = req.user;

    const product = await prisma.product.findUnique({
      where: { id: Number(id) },
    });

    if (!product) {
      return reply.status(404).send({ message: "Product not found" });
    }

    // 🔥 Permission check
    if (
      user.role !== "SUPER_ADMIN" &&
      product.createdBy !== user.id
    ) {
      return reply.status(403).send({
        message: "Not allowed",
      });
    }

    const updated = await prisma.product.update({
      where: { id: Number(id) },
      data: req.body,
    });

    return reply.send({
      message: "Product updated",
      product: updated,
    });

  } catch (error) {
    return reply.status(500).send({
      message: "Error updating product",
    });
  }
};



export const deleteProduct = async (req, reply) => {
  try {
    const { id } = req.params;
    const user = req.user;

    const product = await prisma.product.findUnique({
      where: { id: Number(id) },
    });

    if (!product) {
      return reply.status(404).send({ message: "Product not found" });
    }

    // 🔥 Permission check
    if (
      user.role !== "SUPER_ADMIN" &&
      product.createdBy !== user.id
    ) {
      return reply.status(403).send({
        message: "Not allowed",
      });
    }

    await prisma.product.delete({
      where: { id: Number(id) },
    });

    return reply.send({
      message: "Product deleted",
    });

  } catch (error) {
    return reply.status(500).send({
      message: "Error deleting product",
    });
  }
};