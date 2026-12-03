import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/* The application imports `@iatec/nephos-react` and `@iatec/nephos` from their built output, as an application that installed them would. */
export default defineConfig({
  plugins: [react()],
  build: { chunkSizeWarningLimit: 1500 },
});
