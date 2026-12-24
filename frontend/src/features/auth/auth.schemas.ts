import { z } from 'zod';

export const nameField = z.string().trim().min(1, 'Enter your name.');
export const emailField = z.string().trim().pipe(z.email('Enter a valid email address.'));
export const passwordField = z.string().min(6, 'Use at least 6 characters.');

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'Enter your password.'),
});

export const registerSchema = z
  .object({
    name: nameField,
    email: emailField,
    password: passwordField,
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: "The passwords don't match.",
  });

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
