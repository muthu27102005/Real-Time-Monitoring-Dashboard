module.exports = {
  preset: 'jest-playwright',
  testMatch: ['**/src/__tests__/**/*.spec.ts'],
  transform: {
    '^.+\\.ts$': 'ts-jest',
  },
  testEnvironment: 'node',
};