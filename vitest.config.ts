import { defineConfig } from 'vitest/config';
import { sveltekit } from '@sveltejs/kit/vite';
import path from 'path';

export default defineConfig({
	plugins: [sveltekit()],
	resolve: {
		alias: {
			$lib: path.resolve('./src/lib')
		}
	},
	test: {
		environment: 'jsdom',
		setupFiles: ['./vitest.setup.ts'],
		globals: true,
		include: ['src/**/*.{test,spec}.{ts,js,svelte}', 'tests/unit/**/*.{test,spec}.{ts,js,svelte}'],
		exclude: ['tests/e2e/**']
	}
});
