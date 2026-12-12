module.exports = {
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/tests/setupTests.js"],
  testMatch: ["<rootDir>/tests/**/*.test.js"],
  transform: { "^.+\\.[jt]sx?$": "babel-jest" },
  moduleNameMapper: { "\\.(css)$": "<rootDir>/tests/styleMock.cjs" },
  collectCoverageFrom: ["src/**/*.{js,jsx}", "!src/main.jsx"],
  clearMocks: true,
};
