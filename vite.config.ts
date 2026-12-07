import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// O catálogo vem da rota pública do site (/api/vinhos). Rodando local, o Vite
// repassa a chamada para vinivinhos.com.br; se falhar, o app usa a cópia salva.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: 'https://vinivinhos.com.br', changeOrigin: true }
    }
  }
});
