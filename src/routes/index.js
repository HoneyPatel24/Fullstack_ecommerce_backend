import authRoutes from '../modules/auth/auth.routes.js';
import productRoutes from '../modules/product/product.routes.js';
import categoryRoutes from '../modules/category/category.routes.js';
// import orderRoutes from '../modules/order/order.routes.js'; (if created)

export default async function (fastify) {
  fastify.register(authRoutes, { prefix: '/auth' });
  fastify.register(productRoutes, { prefix: '/products' });
  // fastify.register(orderRoutes, { prefix: '/orders' });
    fastify.register(categoryRoutes, { prefix: "/categories" });
}