import { resetPasswordSchema, signInSchema, signUpSchema, validate } from '../schemas';

describe('auth schemas', () => {
  it('normalises e-mail on sign-in', () => {
    const result = validate(signInSchema, { email: '  Ali@Std.IEU.edu.tr ', password: 'password1' });
    expect(result.data?.email).toBe('ali@std.ieu.edu.tr');
  });

  it('rejects non-university e-mail on sign-up', () => {
    const result = validate(signUpSchema, {
      fullName: 'Ali Veli',
      email: 'ali@gmail.com',
      password: 'password1',
    });
    expect(result.errors?.email).toBe('auth.errors.notUniversityEmail');
  });

  it('reports the first error per field', () => {
    const result = validate(signUpSchema, { fullName: 'A', email: 'x', password: '123' });
    expect(result.errors).toEqual({
      fullName: 'auth.errors.nameRequired',
      email: 'auth.errors.invalidEmail',
      password: 'auth.errors.passwordTooShort',
    });
  });

  it('requires a 6-digit code for password reset', () => {
    const base = { email: 'ali@std.ieu.edu.tr', password: 'password1' };
    expect(validate(resetPasswordSchema, { ...base, code: '12345' }).errors?.code).toBe(
      'auth.errors.codeInvalid',
    );
    expect(validate(resetPasswordSchema, { ...base, code: ' 123456 ' }).data?.code).toBe('123456');
  });
});
