import { typescript, typescriptParser, globalsPkg } from '@any-listen/eslint/eslint.config.mjs'
// import reactNativeConfig from '@react-native/eslint-config/flat'
// import react from 'eslint-plugin-react'
import reactHooks from 'eslint-plugin-react-hooks'

// import { typescriptRule } from '@any-listen/eslint/eslint.config.mjs'
/** @type {import('eslint').Linter.Config[]} */
const config = [
  {
    ...typescript,
    files: ['**/*.tsx', '**/*.ts'],
  },
  {
    languageOptions: {
      parserOptions: {
        parser: typescriptParser,
      },
    },
  },
  // ...reactNativeConfig,
  // {
  //   files: ['**/*.{js,jsx,mjs,cjs,ts,tsx}'],
  //   plugins: {
  //     react,
  //   },
  //   languageOptions: {
  //     parserOptions: {
  //       ecmaFeatures: {
  //         jsx: true,
  //       },
  //     },
  //     globals: {
  //       ...globalsPkg.browser,
  //     },
  //   },
  //   rules: {
  //     // ... any rules you want
  //     // 'react/jsx-uses-react': 'error',
  //     // 'react/jsx-uses-vars': 'error',
  //   },
  //   // ... others are omitted for brevity
  // },
  reactHooks.configs.flat.recommended,
]

export default config
