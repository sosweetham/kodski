<script lang="ts">
	import { shot as findShot } from '$lib/journey/data';

	/** A project screenshot from shots.ts in a rounded frame; opens the full image in a new tab. */
	let { slug, class: className = '' }: { slug: string; class?: string } = $props();

	const shot = $derived(findShot(slug));
	const portrait = $derived(slug.endsWith('-phone'));
</script>

{#if shot}
	<a
		href={shot.src}
		target="_blank"
		rel="noopener"
		title={shot.project}
		class="frame bg-card block overflow-hidden rounded-lg border shadow-md {className}"
		style="aspect-ratio: {portrait ? '10 / 16' : '16 / 10'}"
	>
		<img
			src={shot.src}
			alt={shot.alt}
			loading="lazy"
			decoding="async"
			class="size-full object-cover object-top"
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
