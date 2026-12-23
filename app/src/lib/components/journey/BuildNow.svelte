<script lang="ts">
	import { onMount } from 'svelte';
	import { now, pace, paceTimes, type EraId } from '$lib/journey/data';
	import { inview } from '$lib/journey/inview';

	/** The closing beat: a few lines on how I build now, plus the guard rails. */
	let { class: className = '' }: { class?: string } = $props();

	const ids: EraId[] = ['hand', 'agents'];
	const max = Math.max(...ids.map((id) => pace[id].perMonth));

	let armed = $state(false);
	let seen = $state(false);
	onMount(() => {
		armed = true;
	});
</script>

<!-- the pace, before and after: the one chart that says why the wall above got so big -->
<figure
	class="pace max-w-3xl {className}"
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
	<figcaption class="text-muted-foreground mt-2 text-sm">{now.paceCaption}</figcaption>
</figure>

<div class="mt-8 max-w-3xl space-y-4 text-xl md:text-2xl">
	{#each now.lines as line, i (i)}
		<p>
			{line}
			{#if i === now.lines.length - 1}
				<img
					src="/emojis/{now.emoji}"
					alt=""
					loading="lazy"
					class="ml-1 inline size-[1.6em] rounded-sm object-cover align-[-0.4em]"
				/>
			{/if}
		</p>
	{/each}
	<dl class="grid grid-cols-3 gap-3 pt-2">
		{#each now.rails as rail (rail.label)}
			<div>
				<dd class="gotham-ultra text-3xl leading-none md:text-4xl">{rail.value}</dd>
				<dt class="text-muted-foreground mt-1 text-sm leading-tight">{rail.label}</dt>
			</div>
		{/each}
	</dl>
</div>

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
