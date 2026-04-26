<script lang="ts">
	import { onMount } from 'svelte';
	import * as d3 from 'd3';
	import * as d3Cloud from 'd3-cloud';
	import type { PageData } from './$types';
	import type { Tag, Word } from '$lib/types';

	const { data }: { data: PageData } = $props();

	onMount(() => {
		const tags: Tag[] = data.tags;
		const slugByText = new Map(tags.map((tag) => [tag.text, tag.slug]));

		if (!tags.length) return;

		const container = document.getElementById('tag-cloud');

		if (!container) return;

		const cloudContainer = container as HTMLElement;

		const colors = [
			'var(--color-chart-1)',
			'var(--color-chart-2)',
			'var(--color-chart-3)',
			'var(--color-chart-4)',
			'var(--color-chart-5)',
			'var(--color-primary)',
			'var(--color-accent)'
		];

		const renderCloud = () => {
			const width = Math.max(320, cloudContainer.clientWidth);
			const height = Math.max(220, cloudContainer.clientHeight);

			d3.select(cloudContainer).selectAll('*').remove();

			const layout = d3Cloud
				.default()
				.size([width, height])
				.words(tags.map((d) => ({ text: d.text, size: d.size, slug: d.slug })))
				.padding(9)
				.rotate(() => 0)
				.font('Merriweather')
				.fontSize((d: Word) => d.size || 0)
				.on('end', draw);

			layout.start();

			function draw(words: Word[]) {
				const wordsWithSlug = words.map((word) => ({
					...word,
					slug: word.slug || slugByText.get(word.text || '')
				}));

				const svg = d3
					.select(cloudContainer)
					.append('svg')
					.attr('viewBox', `0 0 ${width} ${height}`)
					.attr('preserveAspectRatio', 'xMidYMid meet')
					.attr('width', '100%')
					.attr('height', '100%')
					.append('g')
					.attr('transform', `translate(${width / 2},${height / 2})`);

				svg
					.selectAll('a')
					.data(wordsWithSlug)
					.enter()
					.append('a')
					.attr('href', (d) => `/tags/${encodeURIComponent(d.slug || '')}`)
					.attr('xlink:href', (d) => `/tags/${encodeURIComponent(d.slug || '')}`)
					.append('text')
					.attr('class', 'cloud-word')
					.style('font-size', (d) => `${d.size || 0}px`)
					.style('font-family', 'Merriweather')
					.style('font-weight', 700)
					.style('fill', (d, i) => colors[i % colors.length])
					.attr('text-anchor', 'middle')
					.attr('transform', (d) => `translate(${d.x || 0},${d.y || 0})rotate(${d.rotate || 0})`)
					.text((d) => d.text || '')
					.on('mouseenter', function (this: SVGTextElement) {
						d3.select(this).style('fill-opacity', 1);
					})
					.on('mouseleave', function (this: SVGTextElement) {
						d3.select(this).style('fill-opacity', 0.65);
					})
					.style('cursor', 'pointer')
					.style('fill-opacity', 0.65);
			}
		};

		renderCloud();

		let resizeTimer: ReturnType<typeof setTimeout> | undefined;

		const onResize = () => {
			if (resizeTimer) clearTimeout(resizeTimer);
			resizeTimer = setTimeout(renderCloud, 160);
		};

		window.addEventListener('resize', onResize);

		return () => {
			window.removeEventListener('resize', onResize);
			if (resizeTimer) clearTimeout(resizeTimer);
		};
	});
</script>

<main class="tags-page">
	<section class="tag-cloud-frame">
		<div id="tag-cloud" class="tag-cloud-canvas"></div>
	</section>
</main>

<style>
	.tags-page {
		flex: 1;
		min-height: 0;
		display: flex;
	}

	.tag-cloud-frame {
		flex: 1;
		min-height: 0;
		width: 100%;
	}

	.tag-cloud-canvas {
		width: 100%;
		height: 100%;
		min-height: 0;
		display: flex;
		justify-content: center;
		align-items: center;
	}

	.tag-cloud-canvas :global(svg) {
		display: block;
		animation: cloud-in 520ms cubic-bezier(0.2, 0.7, 0.2, 1);
	}

	.tag-cloud-canvas :global(.cloud-word) {
		transition: fill-opacity 240ms ease;
	}

	@keyframes cloud-in {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}

	@media (max-width: 640px) {
		.tag-cloud-frame {
			border-radius: 1.1rem;
		}
	}
</style>
