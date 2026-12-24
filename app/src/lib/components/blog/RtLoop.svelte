<!-- posts load on demand: the styles go out inside the page, not as a stylesheet that lands after it -->
<svelte:options css="injected" />

<script lang="ts">
	/**
	 * The loop I build in, one stop at a time, with who holds each stop and something public to
	 * check it against. Every number is from github.com/sosweetham/openloop (main, Dec 2026).
	 */
	import { onMount } from 'svelte';
	import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
	import { inview } from '$lib/journey/inview';

	type Who = 'me' | 'agents' | 'machines';
	const repo = 'https://github.com/sosweetham/openloop';
	const steps: { who: Who; name: string; big: string; unit: string; line: string; href: string }[] =
		[
			{
				who: 'me',
				name: 'design',
				big: '1,172',
				unit: 'lines of architecture doc',
				line: 'Processes, clocks, the path of a frame. The code answers to it.',
				href: `${repo}/blob/main/docs/ARCHITECTURE.md`
			},
			{
				who: 'me',
				name: 'rules',
				big: '9',
				unit: 'symlinks to one rulebook',
				line: 'Whichever agent shows up reads the same AI.md first.',
				href: `${repo}/blob/main/AI.md`
			},
			{
				who: 'agents',
				name: 'typing',
				big: '4',
				unit: 'pull requests in a stack',
				line: 'Linux, a media service, Wi-Fi, a media player. Each on top of the last.',
				href: `${repo}/pull/20`
			},
			{
				who: 'machines',
				name: 'tests',
				big: '695',
				unit: 'tests, zero headsets',
				line: 'A scripted fake headset stalls, drifts its clock and begs for keyframes.',
				href: `${repo}/tree/main/packages/rust/fake-headset`
			},
			{
				who: 'me',
				name: 'review',
				big: '82',
				unit: 'findings on one merge',
				line: '81 fixed, 1 already fixed. Then a list called "For the owner to decide".',
				href: `${repo}/pull/20`
			},
			{
				who: 'me',
				name: 'gates',
				big: '9',
				unit: 'pass or fail gates',
				line: 'Done when the session report passes, not when it looks right.',
				href: `${repo}/blob/main/docs/ROADMAP.md#quality-gates`
			}
		];
	const tone: Record<Who, string> = {
		me: 'bg-primary text-primary-foreground',
		agents: 'bg-tertiary text-background',
		machines: 'bg-secondary text-secondary-foreground'
	};
	const whos: Who[] = ['me', 'agents', 'machines'];
	const mine = steps.filter((s) => s.who === 'me').length;

	let at = $state(0);
	let visible = $state(false);
	let touched = $state(false);
	const step = $derived(steps[at]);

	onMount(() => {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const timer = setInterval(() => {
			if (visible && !touched) at = (at + 1) % steps.length;
		}, 3200);
		return () => clearInterval(timer);
	});
</script>

<figure
	class="not-prose bg-card text-card-foreground my-6 overflow-hidden rounded-lg border p-3 sm:p-4"
	use:inview={{ onchange: (v) => (visible = v) }}
>
	<div class="text-muted-foreground mb-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs">
		{#each whos as who (who)}
			<span class="inline-flex items-center gap-1.5">
				<span class="size-3 rounded-full {tone[who]}"></span>{who}
			</span>
		{/each}
	</div>

	<ol class="track grid grid-cols-6">
		{#each steps as s, i (s.name)}
			<li class="relative flex flex-col items-center gap-2">
				<button
					type="button"
					class="dot gotham-ultra relative z-10 grid size-10 place-items-center rounded-full text-sm transition-transform sm:size-12 {tone[
						s.who
					]}"
					class:on={i === at}
					aria-pressed={i === at}
					aria-label="{s.name}, held by {s.who}"
					onclick={() => {
						at = i;
						touched = true;
					}}>{i + 1}</button
				>
				<span
					class="font-mono text-xs max-sm:tracking-tighter {i === at
						? 'text-foreground font-bold'
						: 'text-muted-foreground'}">{s.name}</span
				>
			</li>
		{/each}
	</ol>
	<div class="text-muted-foreground mt-1 text-center font-mono text-xs">↺ and round again</div>

	<div class="bg-muted/50 mt-3 min-h-44 rounded-md border p-3 sm:p-4" aria-live="polite">
		<div class="flex items-center justify-between gap-2 font-mono text-xs">
			<span class="text-muted-foreground">{at + 1}. {step.name}</span>
			<span class="rounded-full px-2 py-0.5 font-bold {tone[step.who]}">{step.who}</span>
		</div>
		<div class="mt-2 flex flex-wrap items-baseline gap-x-2">
			<span class="gotham-ultra text-4xl leading-none tabular-nums sm:text-5xl">{step.big}</span>
			<span class="text-muted-foreground text-sm">{step.unit}</span>
		</div>
		<p class="mt-2 text-sm sm:text-base">{step.line}</p>
		<a
			href={step.href}
			target="_blank"
			rel="noopener noreferrer"
			class="anchor mt-2 inline-flex min-h-10 items-center gap-1 text-sm font-bold"
		>
			check it <ArrowUpRight class="size-4" />
		</a>
	</div>

	<figcaption class="text-muted-foreground mt-2 text-sm">
		{mine} of {steps.length} stops are mine. The typing is not one of them.
	</figcaption>
</figure>

<style>
	/* the line the dots sit on */
	.track {
		position: relative;
	}
	.track::before {
		content: '';
		position: absolute;
		left: calc(100% / 12);
		right: calc(100% / 12);
		top: 1.25rem;
		height: 2px;
		background: var(--border);
	}
	@media (min-width: 640px) {
		.track::before {
			top: 1.5rem;
		}
	}
	.dot {
		opacity: 0.7;
	}
	.dot.on {
		opacity: 1;
		transform: scale(1.15);
		box-shadow:
			0 0 0 3px var(--card),
			0 0 0 5px var(--foreground);
	}
	.dot:hover,
	.dot:focus-visible {
		opacity: 1;
	}
	@media (prefers-reduced-motion: reduce) {
		.dot {
			transition: none;
		}
	}
</style>
