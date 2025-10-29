import { defineConfig } from 'tsdown';

export default defineConfig([
  {
    outDir: 'dist',
    dts: {
      emitDtsOnly: true
    },
    clean: true
  },
  {
    format: 'esm',
    dts: false,
    clean: true,
    outputOptions: {
      file: './dist/es/index.mjs'
    }
  },
  {
    format: 'cjs',
    dts: false,
    clean: true,
    outputOptions: {
      file: './dist/cjs/index.cjs'
    }
  },
])
