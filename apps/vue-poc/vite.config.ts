import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';
/* The application imports `@iatec/nephos-vue` and `@iatec/nephos` from their built output, as an application that installed them would.
 * It sets no `isCustomElement`: the wrappers render the elements, so the compiler never meets an `nph-` tag it does not know (P151). */
export default defineConfig({
  plugins: [vue()],
  build: { chunkSizeWarningLimit: 1500 },
});
