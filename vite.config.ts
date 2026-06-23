import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

const mockFetchPlugin = {
  name: 'mock-fetch',
  resolveId(id) {
    if (id.includes('cross-fetch') || id.includes('node-fetch') || id.includes('whatwg-fetch') || id.includes('formdata-polyfill')) {
      return '\0mock-fetch';
    }
  },
  load(id) {
    if (id === '\0mock-fetch') {
      return `
        export const fetch = window.fetch.bind(window);
        export const Headers = window.Headers;
        export const Request = window.Request;
        export const Response = window.Response;
        export const FormData = window.FormData;
        export default fetch;
      `;
    }
  }
};

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), mockFetchPlugin],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
