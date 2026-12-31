import { validateEnv } from './env.js';

describe('validateEnv', () => {
  it('uses the default port when none is set', () => {
    expect(validateEnv({})).toEqual({ API_PORT: 3000 });
  });

  it('converts the port to a number', () => {
    expect(validateEnv({ API_PORT: '4100' })).toEqual({ API_PORT: 4100 });
  });

  it.each(['abc', '0', '70000', '30.5'])('rejects %s as a port', (port) => {
    expect(() => validateEnv({ API_PORT: port })).toThrow('API_PORT');
  });
});
