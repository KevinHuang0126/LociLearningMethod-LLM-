import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import electron from 'vite-plugin-electron';
import renderer from 'vite-plugin-electron-renderer';
// https://vite.dev/config/
export default defineConfig({
    plugins: [
        react(),
        electron([
            {
                entry: 'electron/main.ts',
                onstart: function (options) {
                    options.startup();
                },
                vite: {
                    build: {
                        sourcemap: 'inline',
                        outDir: 'dist-electron',
                        rollupOptions: {
                            external: ['better-sqlite3'],
                            output: {
                                format: 'cjs',
                                entryFileNames: '[name].cjs',
                            },
                        },
                    },
                },
            },
            {
                entry: 'electron/preload.ts',
                onstart: function (options) {
                    options.reload();
                },
            },
        ]),
        renderer(),
    ],
    server: {
        port: 3000,
    },
    build: {
        emptyOutDir: false,
    },
    base: './',
    css: {
        postcss: './postcss.config.js',
    },
});
