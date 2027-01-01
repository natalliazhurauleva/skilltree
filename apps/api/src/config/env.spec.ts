import { validateEnv } from './env.js';

const DATABASE_URL = 'postgresql://user:password@localhost:5432/skilltree';

describe('validateEnv', () => {
  it('fills in the defaults', () => {
    expect(validateEnv({ DATABASE_URL })).toEqual({
      NODE_ENV: 'development',
      API_PORT: 3000,
      DATABASE_URL,
    });
  });

  it('converts the port to a number', () => {
    expect(validateEnv({ API_PORT: '4100', DATABASE_URL }).API_PORT).toBe(4100);
  });

  it.each(['abc', '0', '70000', '30.5'])('rejects %s as a port', (port) => {
    expect(() => validateEnv({ API_PORT: port, DATABASE_URL })).toThrow('API_PORT');
  });

  it.each([undefined, '', 'https://example.com'])('rejects %s as a database URL', (url) => {
    expect(() => validateEnv({ DATABASE_URL: url })).toThrow('DATABASE_URL');
  });
});
