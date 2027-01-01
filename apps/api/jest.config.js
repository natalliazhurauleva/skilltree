/** @type {import('jest').Config} */
export default {
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  // The API tests share one database.
  maxWorkers: 1,
  globalSetup: '<rootDir>/test/global-setup.js',
  // Nest 12 ships ES modules only, so tests run as ES modules too.
  extensionsToTreatAsEsm: ['.ts'],
  setupFilesAfterEnv: ['<rootDir>/test/load-nest.js'],
  transform: { '^.+\\.ts$': ['ts-jest', { useESM: true }] },
  moduleNameMapper: { '^(\\.{1,2}/.*)\\.js$': '$1' },
};
