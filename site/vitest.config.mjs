import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'url';
import { resolve, dirname } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  // Use esbuild's built-in automatic JSX transform — avoids importing
  // @vitejs/plugin-react which would pull in top-level vite@8 / rolldown.
  esbuild: {
    jsx: 'automatic',
  },
  test: {
    environment: 'happy-dom',
    globals: true,
    setupFiles: ['./src/components/OrbitalGraph/__tests__/setup.js'],
    include: ['src/**/__tests__/**/*.test.{js,jsx}', 'scripts/**/__tests__/**/*.test.js'],
    coverage: {
      provider: 'v8',
      include: ['src/components/OrbitalGraph/**'],
    },
  },
  resolve: {
    alias: {
      '@docusaurus/BrowserOnly': resolve(
        __dirname,
        'src/components/OrbitalGraph/__tests__/__mocks__/BrowserOnly.jsx',
      ),
      '@docusaurus/Link': resolve(
        __dirname,
        'src/components/ModuleCatalogueGrid/__tests__/__mocks__/Link.jsx',
      ),
      '@docusaurus/useBaseUrl': resolve(
        __dirname,
        'src/components/ModuleCatalogueGrid/__tests__/__mocks__/useBaseUrl.js',
      ),
      '@site': resolve(__dirname, '.'),
    },
  },
});
