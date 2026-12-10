import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// GitHub Pages serves this app under /Medix/ (the repository name, case-sensitive).
export default defineConfig({
  base: '/Medix/',
  plugins: [react()],
  test: { environment: 'node' },
});
