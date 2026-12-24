<script module>
	import { h1, h2, h3, h4, h5, h6, img, strong, a } from '$lib/components/markdown';
	export { h1, h2, h3, h4, h5, h6, img, strong, a };
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { emojiPaths } from '$lib/emojis';

	let { children }: { children?: Snippet; [key: string]: unknown } = $props();

	/** `:$random$:` in a post renders a placeholder span; swap each for a random emoji on every load. */
	function hydrateRandomEmojis() {
		document.querySelectorAll('.random-emoji').forEach((el) => {
			const path = emojiPaths[Math.floor(Math.random() * emojiPaths.length)];
			const img = document.createElement('img');
			// lazy before src: otherwise every pick on a long page is fetched at once (the style below holds its box)
			img.loading = 'lazy';
			img.decoding = 'async';
			img.src = path;
			img.className = 'custom-emoji';
			// decoration: a screen reader skips it instead of reading "random" mid-sentence
			img.alt = '';
			img.style.cssText = 'display: inline; aspect-ratio: 1; width: 1.75em; margin: 0 0.2em';
			el.replaceWith(img);
		});
	}

	afterNavigate(hydrateRandomEmojis);
</script>

{@render children?.()}
