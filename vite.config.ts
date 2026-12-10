import adapterNode from '@sveltejs/adapter-node';
import adapterStatic from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';
import tailwindcss from '@tailwindcss/vite';

// GitHub's CI builds the static site for GitHub Pages, everything else builds a Node server.
// 404.html is what Pages serves for the routes that are not prerendered.
const adapter = process.env.GITHUB_ACTIONS
	? adapterStatic({ fallback: '404.html' })
	: adapterNode();

// Pages serves the site from a subpath (e.g. /AlmaAule), set by the deploy workflow
const base = (process.env.BASE_PATH ?? '') as '' | `/${string}`;

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			adapter,
			paths: { base },
			preprocess: vitePreprocess()
		})
	],
	test: {
		include: ['src/**/*.{test,spec}.{js,ts}']
	}
});
