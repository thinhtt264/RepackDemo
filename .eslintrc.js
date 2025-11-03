module.exports = {
  root: true,
  extends: '@react-native',
  overrides: [
    {
      files: ['*.mjs'],
      parserOptions: {
        sourceType: 'module',
        ecmaVersion: 2020,
      },
    },
  ],
};
