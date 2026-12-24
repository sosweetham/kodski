<script lang="ts">
	import { shot as findShot } from '$lib/journey/data';
	import { shotSrcset } from '$lib/journey/shots';

	/** A project screenshot from shots.ts in a rounded frame. It links to `href` (the repo), or to the full image. */
	let {
		slug,
		href = '',
		class: className = ''
	}: { slug: string; href?: string; class?: string } = $props();

	const shot = $derived(findShot(slug));
</script>

{#if shot}
	<a
		href={href || shot.src}
		target="_blank"
		rel="noopener noreferrer"
		title={shot.project}
		class="frame block overflow-hidden rounded-lg {shot.framed
			? ''
			: 'bg-card border shadow-md'} {className}"
		style="aspect-ratio: {shot.ratio ?? '16 / 10'}"
	>
		<!-- sizes: the slot's own width where the browser can work it out (lazy images), else a fair guess -->
		<img
			src={shot.src}
			srcset={shotSrcset(shot)}
			sizes={shotSrcset(shot) ? 'auto, (max-width: 640px) 50vw, 400px' : undefined}
			alt={shot.alt}
			loading="lazy"
			decoding="async"
			class="size-full {shot.framed ? 'object-contain' : 'object-cover object-top'}"
		/>
	</a>
{/if}

<style>
	.frame {
		transition:
			transform 200ms ease,
			box-shadow 200ms ease;
	}
	.frame:hover,
	.frame:focus-visible {
		transform: translateY(-3px) scale(1.015);
		box-shadow: 0 14px 30px -12px color-mix(in oklab, var(--primary) 55%, transparent);
	}
	@media (prefers-reduced-motion: reduce) {
		.frame {
			transition: none;
		}
		.frame:hover,
		.frame:focus-visible {
			transform: none;
		}
	}
</style>
