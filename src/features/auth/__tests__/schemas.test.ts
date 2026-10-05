import { matchesDomain } from '@/features/universities/domains';

import { codeField, emailSchema, makeSignUpSchema, passwordSignInSchema, validate } from '../schemas';

const domains = ['std.ieu.edu.tr', 'ieu.edu.tr'];
const signUpSchema = makeSignUpSchema((email) => matchesDomain(email, domains));

describe('matchesDomain', () => {
  it.each([
    ['ali.veli@std.ieu.edu.tr', true],
    ['hoca@ieu.edu.tr', true],
    ['  Mixed.Case@STD.IEU.EDU.TR ', true],
    ['someone@gmail.com', false],
    ['fake@ieu.edu.tr.evil.com', false],
    ['fake@sub.ieu.edu.tr', false],
    ['no-at-sign', false],
  ])('%s -> %s', (email, expected) => {
    expect(matchesDomain(email, domains)).toBe(expected);
  });
});

describe('auth schemas', () => {
  it('normalises e-mail', () => {
    expect(validate(emailSchema, { email: '  Ali@Std.IEU.edu.tr ' }).data?.email).toBe('ali@std.ieu.edu.tr');
  });

  it('requires a password for password sign-in', () => {
    expect(validate(passwordSignInSchema, { email: 'a@ieu.edu.tr', password: '' }).errors?.password).toBe(
      'auth.errors.passwordRequired',
    );
  });

  it('rejects non-university e-mail and missing consent on sign-up', () => {
    const result = validate(signUpSchema, { fullName: 'Ali Veli', email: 'ali@gmail.com', consent: false });
    expect(result.errors).toEqual({
      email: 'auth.errors.notUniversityEmail',
      consent: 'auth.errors.consentRequired',
    });
  });

  it('accepts a valid sign-up', () => {
    const result = validate(signUpSchema, {
      fullName: ' Ali Veli ',
      email: 'ali@std.ieu.edu.tr',
      consent: true,
    });
    expect(result.data).toEqual({ fullName: 'Ali Veli', email: 'ali@std.ieu.edu.tr', consent: true });
  });

  it('validates codes of the configured length', () => {
    expect(codeField.safeParse(' 12345678 ').success).toBe(true);
    expect(codeField.safeParse('123456').success).toBe(false);
  });
});
