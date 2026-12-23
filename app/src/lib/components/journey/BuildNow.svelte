<script lang="ts">
	import { onMount } from 'svelte';
	import { agentsFrom, full, now, years } from '$lib/journey/data';
	import { inview } from '$lib/journey/inview';

	/** The closing beat: the hand-typed years next to today, on the same bars as the big graph. */
	let { class: className = '' }: { class?: string } = $props();

	let armed = $state(false);
	let seen = $state(false);
	onMount(() => {
		armed = true;
	});

	const max = Math.max(...years.map((y) => y.total));
</script>

<div
	class="grid items-center gap-10 lg:grid-cols-2 lg:gap-16 {className}"
	class:armed
	class:in={seen}
	use:inview={{ once: true, threshold: 0.2, onchange: (v) => v && (seen = true) }}
>
	<div class="space-y-4 text-xl md:text-2xl">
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

	<figure>
		<div class="flex h-44 items-end gap-1.5 md:h-56" aria-hidden="true">
			{#each years as y, i (y.year)}
				<div class="flex h-full flex-1 flex-col justify-end">
					<div
						class="bar rounded-t-sm {y.year >= agentsFrom ? 'bg-primary' : 'bg-tertiary'}"
						style="height: {Math.max((y.total / max) * 100, 1.5)}%; --i: {i}"
					></div>
					<span class="text-muted-foreground mt-1 text-center text-[11px] tabular-nums md:text-xs">
						'{String(y.year).slice(2)}
					</span>
				</div>
			{/each}
		</div>
		<figcaption class="mt-4 grid grid-cols-2 gap-4">
			{#each [{ ...now.hand, cls: 'bg-tertiary' }, { ...now.steer, cls: 'bg-primary' }] as side (side.label)}
				<div>
					<div class="gotham-ultra text-3xl leading-none md:text-5xl">{full(side.total)}</div>
					<div class="mt-2 flex items-start gap-1.5 text-sm leading-tight md:text-base">
						<span class="mt-[0.2em] size-3 shrink-0 rounded-[3px] {side.cls}"></span>
						<span
							><b>{side.span}</b><br /><span class="text-muted-foreground">{side.label}</span></span
						>
					</div>
				</div>
			{/each}
		</figcaption>
	</figure>
</div>

<style>
	.bar {
		transform-origin: bottom;
	}
	.armed .bar {
		transform: scaleY(0);
		transition: transform 900ms cubic-bezier(0.22, 1, 0.36, 1);
		transition-delay: calc(var(--i) * 80ms);
	}
	.armed.in .bar {
		transform: scaleY(1);
	}
	@media (prefers-reduced-motion: reduce) {
		.armed .bar {
			transform: none;
			transition: none;
		}
	}
</style>
