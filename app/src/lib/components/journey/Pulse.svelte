<!-- also used inside posts, which load on demand: the styles go out inside the page -->
<svelte:options css="injected" />

<script lang="ts">
	import { onMount } from 'svelte';
	import { full, pulse } from '$lib/journey/data';
	import { inview } from '$lib/journey/inview';

	/** One year month by month, with a mark on the month life got in the way: the bars keep going. */
	/** `bare`: no frame of its own, for when it sits inside another card */
	let { bare = false, class: className = '' }: { bare?: boolean; class?: string } = $props();

	const max = Math.max(...pulse.months.map((m) => m.total), 1);

	let armed = $state(false);
	let seen = $state(false);
	onMount(() => {
		armed = true;
	});
</script>

<figure
	class="pulse {bare ? '' : 'bg-card/60 rounded-2xl border p-4 md:p-6'} {className}"
	class:armed
	class:in={seen}
	use:inview={{ once: true, threshold: 0.3, onchange: (v) => v && (seen = true) }}
>
	<figcaption class="mb-3 text-lg leading-snug font-bold md:text-xl">
		{pulse.title}
		<img
			src="/emojis/{pulse.emoji}"
			alt=""
			loading="lazy"
			class="ml-1 inline size-[1.5em] object-contain align-[-0.35em]"
		/>
	</figcaption>
	<ol class="bars" aria-label={pulse.label}>
		{#each pulse.months as m, i (m.name)}
			<li class:marked={!!m.mark} class:big={m.mark?.big} style="--i: {i}">
				<span class="mark">{m.mark?.text ?? ''}</span>
				<span class="col">
					<span class="bar" style="height: {Math.max(2, (m.total / max) * 100)}%"></span>
				</span>
				<b class="tabular-nums">{full(m.total)}</b>
				<span class="name">{m.name[0]}<span class="rest">{m.name.slice(1)}</span></span>
			</li>
		{/each}
	</ol>
	<p class="text-muted-foreground mt-2 text-sm">{pulse.caption}</p>
</figure>

<style>
	.pulse {
		container-type: inline-size;
	}
	.bars {
		display: grid;
		grid-template-columns: repeat(12, minmax(0, 1fr));
		gap: clamp(0.15rem, 1vw, 0.6rem);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	li {
		display: flex;
		min-width: 0;
		flex-direction: column;
		align-items: center;
		gap: 0.2rem;
	}
	.col {
		display: flex;
		width: 100%;
		height: clamp(4.5rem, 14vw, 7.5rem);
		align-items: flex-end;
	}
	.bar {
		display: block;
		width: 100%;
		border-radius: 0.3rem 0.3rem 0 0;
		background: color-mix(in oklab, var(--tertiary) 55%, transparent);
		transform-origin: bottom;
	}
	.marked .bar {
		background: var(--tertiary);
	}
	.big .bar {
		background: var(--destructive);
	}
	/* the mark sits over its own month and may run wider than the column */
	.mark {
		height: 1.1rem;
		font-size: 0.75rem;
		font-weight: 700;
		line-height: 1.1rem;
		white-space: nowrap;
		color: var(--muted-foreground);
	}
	.big .mark {
		color: color-mix(in oklab, var(--destructive) 75%, var(--foreground));
	}
	b {
		font-size: 0.75rem;
		line-height: 1;
	}
	.name {
		position: relative;
		font-size: 0.75rem;
		line-height: 1;
		color: var(--muted-foreground);
	}
	/* twelve names in under 288px would touch: first letters only, the rest stays for screen readers */
	@container (max-width: 17.99rem) {
		.rest {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			white-space: nowrap;
		}
	}
	/* twelve columns on a phone: the counts would collide, the bars say it */
	@media (max-width: 639px) {
		b {
			display: none;
		}
		.name {
			font-size: 0.75rem;
			letter-spacing: -0.02em;
		}
	}
	.armed .bar {
		transform: scaleY(0);
		transition: transform 700ms cubic-bezier(0.22, 1, 0.36, 1);
		transition-delay: calc(var(--i) * 45ms);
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
