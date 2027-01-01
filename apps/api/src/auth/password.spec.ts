import { hashPassword, verifyPassword } from './password.js';

describe('password hashing', () => {
  it('accepts only the right password', async () => {
    const hash = await hashPassword('correct horse');

    expect(hash).not.toContain('correct horse');
    await expect(verifyPassword('correct horse', hash)).resolves.toBe(true);
    await expect(verifyPassword('wrong horse', hash)).resolves.toBe(false);
  });

  it('gives the same password a different hash each time', async () => {
    expect(await hashPassword('same')).not.toBe(await hashPassword('same'));
  });
});
