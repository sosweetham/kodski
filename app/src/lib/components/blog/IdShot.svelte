<script lang="ts">
	import { shot as findShot } from '$lib/journey/data';

	/** A screenshot from shots.ts as a plain figure with a caption: for things that have no public link. */
	let {
		slug,
		caption = '',
		class: className = ''
	}: { slug: string; caption?: string; class?: string } = $props();

	const shot = $derived(findShot(slug));
</script>

{#if shot}
	<figure class="not-prose m-0 {className}">
		<img
			src={shot.src}
			alt={shot.alt}
			loading="lazy"
			decoding="async"
			class="w-full rounded-lg {shot.framed ? '' : 'bg-card border shadow-md'}"
			style="aspect-ratio: {shot.ratio ?? '16 / 10'}; object-fit: {shot.framed
				? 'contain'
				: 'cover'}; object-position: top"
		/>
		{#if caption}
			<figcaption class="text-muted-foreground mt-1.5 text-xs">{caption}</figcaption>
		{/if}
	</figure>
{/if}
