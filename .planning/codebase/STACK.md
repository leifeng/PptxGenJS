# Technology Stack

**Analysis Date:** 2026-06-10

## Languages

**Primary:**
- TypeScript 4.7.4 - Core development language for the library

**Secondary:**
- JavaScript - Browser/demos usage

## Runtime

**Environment:**
- Node.js 18.7.3+ (peer dependency)
- Browser (all modern browsers via IIFE bundle)

**Package Manager:**
- npm (package-lock.json present)

## Frameworks

**Core:**
- None - Pure TypeScript library

**Build/Dev:**
- Rollup 2.57.0 - Module bundler (`rollup.config.js`)
- Gulp 4.0.2 - Task runner (`gulpfile.js`)
- TypeScript 4.7.4 - Type checking and compilation
- rollup-plugin-typescript2 0.31.2 - TypeScript integration for Rollup

**Linting/Formatting:**
- ESLint 8.22.0 - Linting
- @typescript-eslint/eslint-plugin 5.33.1 - TypeScript ESLint rules
- @typescript-eslint/parser 5.33.0 - TypeScript parser for ESLint
- eslint-config-prettier 10.1.8 - Prettier integration
- eslint-config-standard-with-typescript 22.0.0 - TypeScript standard config
- Prettier 2.x - Code formatting (`.prettierrc.js`)

**Testing:**
- Not detected in package.json - No test framework listed

## Key Dependencies

**Critical:**
- jszip 3.10.1 - ZIP archive generation (OOXML is ZIP-based)
- image-size 1.0.0 - Image dimension detection
- https - Built-in Node module for secure connections

**Dev Infrastructure:**
- @rollup/plugin-node-resolve 13.0.5 - Resolve node_modules
- @rollup/plugin-commonjs 21.0.2 - Convert CommonJS to ES modules
- gulp-concat 2.6.1 - File concatenation
- gulp-uglify 3.0.2 - JS minification
- gulp-sourcemaps 3.0.0 - Source map generation
- gulp-insert 0.5.0 - File content insertion
- gulp-ignore 3.0.0 - File filtering
- gulp-delete-lines 0.0.7 - Line deletion utility
- express 4.17.1 - Local dev server (demos)

## Configuration

**Environment:**
- Not applicable - No runtime environment variables

**Build:**
- `rollup.config.js` - Rollup bundler config
- `gulpfile.js` - Gulp task definitions
- `tsconfig.json` - TypeScript config (target ES2020, strictNullChecks: false)
- `.eslintrc.js` - ESLint rules
- `.prettierrc.js` - Prettier formatting rules

## Platform Requirements

**Development:**
- Node.js 18.7.3+
- npm for package management

**Production:**
- Node.js 18.7.3+ (for server-side usage)
- Modern browser (for client-side usage)
- No native dependencies

---

*Stack analysis: 2026-06-10*