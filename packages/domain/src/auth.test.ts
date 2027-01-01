import { describe, expect, it } from 'vitest';
import { signUpSchema } from './auth.js';

const valid = { name: 'Ada', email: 'ada@example.com', password: 'long enough' };

describe('signUpSchema', () => {
  it('cleans up the name and email but not the password', () => {
    expect(
      signUpSchema.parse({ name: ' Ada ', email: ' Ada@Example.com ', password: ' spaces kept ' }),
    ).toEqual({ name: 'Ada', email: 'ada@example.com', password: ' spaces kept ' });
  });

  it.each([
    ['name', '   '],
    ['email', 'ada@'],
    ['password', '1234567'],
    ['password', 'x'.repeat(129)],
  ])('rejects %s "%s"', (field, value) => {
    const result = signUpSchema.safeParse({ ...valid, [field]: value });

    expect(result.error?.issues.map((issue) => issue.path)).toEqual([[field]]);
  });
});
