<script lang="ts">
	import { eraSplit, full, type EraId } from '$lib/journey/data';

	/** The label over a block of work: which era it is, how long it ran and how fast the commits landed. */
	let {
		era,
		/** the total on the right; leave out where the same number is already on screen */
		stats = true,
		class: className = ''
	}: { era: EraId; stats?: boolean; class?: string } = $props();

	const e = $derived(eraSplit[era]);
</script>

<div
	class="mark flex flex-wrap items-center gap-x-3 gap-y-1.5 {className}"
	class:agents={era === 'agents'}
>
	<span class="pill gotham-ultra">{e.label}</span>
	<span class="text-muted-foreground text-sm md:text-base">{e.span}</span>
	<span class="rule" aria-hidden="true"></span>
	{#if stats}
		<span class="basis-full text-sm tabular-nums sm:basis-auto md:text-base">
			<b>{full(e.total)}</b> <span class="text-muted-foreground">contributions {e.over}</span>
		</span>
	{/if}
</div>

<style>
	.pill {
		border: 2px solid color-mix(in oklab, var(--foreground) 45%, transparent);
		border-radius: 999px;
		padding: 0.2rem 0.85rem;
		font-size: 1rem;
		line-height: 1.3;
		white-space: nowrap;
	}
	.agents .pill {
		border-color: var(--tertiary);
		background: var(--tertiary);
		color: var(--tertiary-foreground);
	}
	.rule {
		flex: 1 1 2rem;
		min-width: 2rem;
		height: 0;
		border-top: 2px dashed color-mix(in oklab, var(--foreground) 22%, transparent);
	}
	.agents .rule {
		border-color: color-mix(in oklab, var(--tertiary) 70%, transparent);
	}
</style>
