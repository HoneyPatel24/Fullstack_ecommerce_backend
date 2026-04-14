import jwt from 'jsonwebtoken';

export const verifyToken = async (request, reply) => {
  try {
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      return reply.code(401).send({ message: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      return reply.code(401).send({ message: 'Invalid token format' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    request.user = decoded; // ✅ VERY IMPORTANT

  } catch (err) {
    return reply.code(401).send({ message: 'Unauthorized' });
  }
};