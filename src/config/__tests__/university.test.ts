import { isUniversityEmail } from '../university';

describe('isUniversityEmail', () => {
  it.each([
    ['ali.veli@std.ieu.edu.tr', true],
    ['hoca@ieu.edu.tr', true],
    ['  Mixed.Case@STD.IEU.EDU.TR ', true],
    ['someone@gmail.com', false],
    ['fake@ieu.edu.tr.evil.com', false],
    ['fake@notieu.edu.tr', false],
    ['no-at-sign', false],
  ])('%s -> %s', (email, expected) => {
    expect(isUniversityEmail(email)).toBe(expected);
  });
});
