import prisma from '../../config/prisma.js';
import jwt from 'jsonwebtoken';
import { hashPassword, comparePassword } from '../../utils/hash.js';
import { registerSchema ,loginSchema} from '../../validations/user.validation.js';
import { Prisma } from '@prisma/client';
import { sendWelcomeEmail } from '../../utils/mailer.js';

export const register = async (req, reply) => {
  try {
    // ✅ 1. Validate input
    const result = registerSchema.safeParse(req.body);

    if (!result.success) {
      const formattedErrors = {};

      result.error.issues.forEach(err => {
        const field = err.path[0];

        // ✅ Only first error per field
        if (!formattedErrors[field]) {
          formattedErrors[field] = err.message;
        }
      });

      return reply.status(400).send({
        errors: formattedErrors,
      });
    }

    // ✅ 2. Extract validated data
    const { name, email, password, role } = result.data;

    // ✅ 3. Hash password
    const hashed = await hashPassword(password);

    // ✅ 4. Create user
    const user = await prisma.user.create({
      data: { name, email, password: hashed, role },
    });
     sendWelcomeEmail(email, name);

    return reply.send({
      message: "User registered successfully",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });

  } catch (error) {

    // ✅ Duplicate email
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return reply.status(400).send({
          message: "Email already registered",
        });
      }
    }

    return reply.status(500).send({
      message: "Something went wrong",
    });
  }
};

export const login = async (req, reply) => {
  try {
    // ✅ 1. Validate input
    const result = loginSchema.safeParse(req.body);

    if (!result.success) {
      const formattedErrors = {};

      result.error.issues.forEach(err => {
        const field = err.path[0];
        if (!formattedErrors[field]) {
          formattedErrors[field] = err.message;
        }
      });

      return reply.status(400).send({ errors: formattedErrors });
    }

    const { email, password,role } = result.data;

    // ✅ 2. Find user (CORRECT)
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return reply.status(400).send({
        message: "Invalid credentials",
      });
    }

    // ✅ 3. Check password
    const isMatch = await comparePassword(password, user.password);

    if (!isMatch) {
      return reply.status(400).send({
        message: "Invalid credentials",
      });
    }

    // ✅ 4. Generate tokens
    const accessToken = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "15m" }
    );

    const refreshToken = jwt.sign(
      { id: user.id },
      process.env.REFRESH_SECRET,
      { expiresIn: "7d" }
    );

    // ✅ 5. Save refresh token in DB
    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken },
    });

    // ✅ 6. Send response
    return reply.send({
      message: "Login successful",
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        role:user.role,
      }
    });

  } catch (error) {
    console.log("LOGIN ERROR 👉", error);

    return reply.status(500).send({
      message: "Something went wrong",
    });
  }
};


export const refreshTokenHandler = async (req, reply) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return reply.status(401).send({ message: "Refresh token required" });
  }

  try {
    const decoded = jwt.verify(refreshToken, process.env.REFRESH_SECRET);

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
    });

    if (!user || user.refreshToken !== refreshToken) {
      return reply.status(403).send({ message: "Invalid refresh token" });
    }

    // ✅ Generate new access token
    const newAccessToken = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "15m" }
    );

    return reply.send({
      accessToken: newAccessToken,
    });

  } catch (error) {
    return reply.status(403).send({ message: "Invalid or expired refresh token" });
  }
};

export const logout = async (req, reply) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return reply.status(400).send({
        message: "Refresh token required",
      });
    }

    // ✅ Find user with this refresh token
    const user = await prisma.user.findFirst({
      where: { refreshToken },
    });

    if (!user) {
      return reply.status(400).send({
        message: "Invalid token",
      });
    }

    // ✅ Remove refresh token from DB
    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: null },
    });

    return reply.send({
      message: "Logout successful",
    });

  } catch (error) {
    console.log("LOGOUT ERROR 👉", error);

    return reply.status(500).send({
      message: "Something went wrong",
    });
  }
};