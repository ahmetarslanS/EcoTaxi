import { z } from 'zod';

import { OTP_LENGTH } from '@/config/app';

// Messages are i18n keys; screens translate them.
export const emailField = z.string().trim().toLowerCase().pipe(z.email('auth.errors.invalidEmail'));

export const codeField = z
  .string()
  .trim()
  .regex(new RegExp(`^\\d{${OTP_LENGTH}}$`), 'auth.errors.codeInvalid');

export const emailSchema = z.object({ email: emailField });

export const passwordSignInSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'auth.errors.passwordRequired'),
});

export function makeSignUpSchema(isAllowedEmail: (email: string) => boolean) {
  return z.object({
    fullName: z.string().trim().min(2, 'auth.errors.nameRequired').max(80),
    email: emailField.refine(isAllowedEmail, 'auth.errors.notUniversityEmail'),
    consent: z.literal(true, 'auth.errors.consentRequired'),
  });
}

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
