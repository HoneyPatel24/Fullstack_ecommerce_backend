import prisma from "../../config/prisma.js";

// ✅ Create Category
export const createCategory = async (req, reply) => {
  try {
    const { name } = req.body;

    if (!name) {
      return reply.status(400).send({
        message: "Category name is required",
      });
    }

    const category = await prisma.category.create({
      data: { name },
    });

    return reply.send({
      message: "Category created successfully",
      data: category,
    });
  } catch (error) {
    return reply.status(500).send({
      message: "Error creating category",
      error: error.message,
    });
  }
};

// ✅ Get All Categories
export const getCategories = async (req, reply) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { createdAt: "asc" },
    });

    return reply.send({
      data: categories,
    });
  } catch (error) {
    return reply.status(500).send({
      message: "Error fetching categories",
      error: error.message,
    });
  }
};

// ✅ Get Single Category
export const getCategoryById = async (req, reply) => {
  try {
    const { id } = req.params;

    const category = await prisma.category.findUnique({
      where: { id: Number(id) },
    });

    if (!category) {
      return reply.status(404).send({
        message: "Category not found",
      });
    }

    return reply.send({ data: category });
  } catch (error) {
    return reply.status(500).send({
      message: "Error fetching category",
      error: error.message,
    });
  }
};

// ✅ Update Category
export const updateCategory = async (req, reply) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    const updated = await prisma.category.update({
      where: { id: Number(id) },
      data: { name },
    });

    return reply.send({
      message: "Category updated successfully",
      data: updated,
    });
  } catch (error) {
    return reply.status(500).send({
      message: "Error updating category",
      error: error.message,
    });
  }
};

// ✅ Delete Category
export const deleteCategory = async (req, reply) => {
  try {
    const { id } = req.params;

    await prisma.category.delete({
      where: { id: Number(id) },
    });

    return reply.send({
      message: "Category deleted successfully",
    });
  } catch (error) {
    return reply.status(500).send({
      message: "Error deleting category",
      error: error.message,
    });
  }
};