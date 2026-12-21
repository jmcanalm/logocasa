import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// --host en package.json permite abrir la app desde el móvil en la misma wifi
export default defineConfig({
  plugins: [react()],
});
