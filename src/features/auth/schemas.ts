import { z } from 'zod';

import { isUniversityEmail } from '@/config/university';

// Messages are i18n keys; screens translate them.
const email = z.string().trim().toLowerCase().pipe(z.email('auth.errors.invalidEmail'));

const password = z.string().min(8, 'auth.errors.passwordTooShort');

const code = z
  .string()
  .trim()
  .regex(/^\d{6}$/, 'auth.errors.codeInvalid');

export const signInSchema = z.object({ email, password });

export const signUpSchema = z.object({
  fullName: z.string().trim().min(2, 'auth.errors.nameRequired').max(80),
  email: email.refine(isUniversityEmail, 'auth.errors.notUniversityEmail'),
  password,
});

export const verifySchema = z.object({ email, code });

export const resetPasswordSchema = z.object({ email, code, password });

export type FieldErrors<T> = Partial<Record<keyof T, string>>;

/** Returns parsed data, or a map of field -> first i18n error key. */
export function validate<S extends z.ZodType<Record<string, unknown>>>(
  schema: S,
  input: unknown,
): { data: z.output<S>; errors?: undefined } | { data?: undefined; errors: FieldErrors<z.input<S>> } {
  const result = schema.safeParse(input);
  if (result.success) return { data: result.data };
  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = String(issue.path[0]);
    errors[key] ??= issue.message;
  }
  return { errors: errors as FieldErrors<z.input<S>> };
}
