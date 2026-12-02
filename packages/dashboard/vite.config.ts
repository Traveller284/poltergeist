/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// REQ-DB-12: deployed at https://<user>.github.io/poltergeist/
export default defineConfig({
  base: '/poltergeist/',
  plugins: [react()],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
