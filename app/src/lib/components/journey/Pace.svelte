<!-- also used inside posts, which load on demand: the styles go out inside the page -->
<svelte:options css="injected" />

<script lang="ts">
	import { onMount } from 'svelte';
	import { now, pace, paceTimes, type EraId } from '$lib/journey/data';
	import { inview } from '$lib/journey/inview';
	import PostLink from './PostLink.svelte';

	/**
	 * The pace, before and after: the last year typed by hand against the first one with agents.
	 * `post` is the slug of its write-up: with it the card says what the number is worth and links there.
	 */
	let { post = '', class: className = '' }: { post?: string; class?: string } = $props();

	const ids: EraId[] = ['hand', 'agents'];
	const max = Math.max(...ids.map((id) => pace[id].perMonth));

	let armed = $state(false);
	let seen = $state(false);
	onMount(() => {
		armed = true;
	});
</script>

<figure
	class="pace bg-card/60 rounded-2xl border p-4 md:p-6 {className}"
	class:armed
	class:in={seen}
	use:inview={{ once: true, threshold: 0.4, onchange: (v) => v && (seen = true) }}
>
	<div class="flex items-end gap-4">
		<div class="min-w-0 flex-1 space-y-3">
			{#each ids as id (id)}
				{@const e = pace[id]}
				<div>
					<div class="flex items-baseline justify-between gap-2 text-sm md:text-base">
						<span class="font-bold">{e.label}</span>
						<span class="text-muted-foreground">{e.span}</span>
					</div>
					<div class="mt-1 flex items-center gap-2">
						<span class="bar {id}" style="width: calc((100% - 4rem) * {e.perMonth / max})"></span>
						<b class="gotham-ultra text-xl tabular-nums md:text-2xl">{e.perMonth}</b>
					</div>
				</div>
			{/each}
		</div>
		<div class="gotham-ultra times shrink-0 text-6xl leading-none md:text-8xl">
			{paceTimes}×
		</div>
	</div>
	<figcaption class="mt-2">
		<span class="text-muted-foreground block text-sm">{now.paceCaption}</span>
		{#if post}
			<span class="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
				<b class="text-lg leading-snug md:text-xl">{now.paceLine}</b>
				<PostLink slug={post} />
			</span>
		{/if}
	</figcaption>
</figure>

<style>
	.bar {
		display: block;
		height: 1.5rem;
		border-radius: 0.4rem;
		flex: 0 0 auto;
		min-width: 0.5rem;
		background: color-mix(in oklab, var(--foreground) 40%, transparent);
		transform-origin: left;
	}
	/* raw --tertiary is a fill colour: too pale for text on the light palettes */
	.times {
		color: color-mix(in oklab, var(--tertiary) 60%, var(--foreground));
	}
	.bar.agents {
		background: var(--tertiary);
	}
	.armed .bar {
		transform: scaleX(0);
		transition: transform 900ms cubic-bezier(0.22, 1, 0.36, 1);
	}
	.armed .bar.agents {
		transition-delay: 200ms;
	}
	.armed.in .bar {
		transform: none;
	}
	@media (prefers-reduced-motion: reduce) {
		.armed .bar {
			transform: none;
			transition: none;
		}
	}
</style>
