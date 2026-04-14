import prisma from '../../config/prisma.js';

export const createOrder = async (req, reply) => {
  const { items } = req.body;

  let total = 0;

  const orderItemsData = await Promise.all(
    items.map(async (item) => {
      const product = await prisma.product.findUnique({ 
        where: { id: item.productId },
      });

      total += product.price * item.quantity;

      return {
        productId: product.id,
        quantity: item.quantity,
        price: product.price,
        createdBy: product.createdBy, // 🔥 important
      };
    })
  );

  const order = await prisma.order.create({
    data: {
      userId: req.user.id,
      total,
      items: {
        create: orderItemsData,
      },
    },
    include: { items: true },
  });

  reply.send(order);
};