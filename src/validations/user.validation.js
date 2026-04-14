import { z } from 'zod';

export const registerSchema = z.object({
  name: z
    .string()
    .nonempty("Name is required")
    .min(3, "Name must be at least 3 characters"),
    
    
  email: z
    .string()
    .email("Invalid email format")
    .nonempty("Email is required"),

  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .nonempty("Password is required"),

    role: z.enum(['SUPER_ADMIN', 'SUB_ADMIN', 'USER'])
});

export const loginSchema = z.object({
  email: z
    .string()
    .nonempty("Email is required")
    .email("Invalid email format"),

  password: z
    .string()
    .nonempty("Password is required"),
});