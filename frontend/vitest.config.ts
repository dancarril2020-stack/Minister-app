// Vitest configuration for frontend unit and component tests.
// Uses jsdom so React Testing Library can render components without a browser.
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: true,
    // Longer than asyncUtilTimeout in setup.ts, so a failure shows what was missing on screen.
    testTimeout: 20_000,
  },
});
