import { defineConfig } from 'vite';

export default defineConfig({
  root: 'src',
  base: '/diamond-baseball/',
  build: {
    outDir: '../.pages',
    emptyOutDir: true,
    rollupOptions: {
      output: {
        entryFileNames: 'assets/[name].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: (asset) => asset.name?.endsWith('.css')
          ? 'assets/[name][extname]'
          : 'assets/[name]-[hash][extname]',
      },
    },
  },
});
