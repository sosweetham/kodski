<script lang="ts">
	import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
	import { onMount } from 'svelte';
	import { crates, crateUnit, full } from '$lib/journey/data';
	import { inview } from '$lib/journey/inview';
	import RegistryBadges from './RegistryBadges.svelte';

	/** One published crate: where to get it (crates.io and npm), its downloads, and who owns it. */
	let { name, agents = false }: { name: string; agents?: boolean } = $props();

	const crate = $derived(crates.find((c) => c.name === name));
	const max = Math.max(...crates.map((c) => c.downloads));

	let armed = $state(false);
	let seen = $state(false);
	onMount(() => {
		armed = true;
	});
</script>

{#if crate}
	<article
		class="bg-card/70 rounded-xl border px-4 py-3"
		class:armed
		class:in={seen}
		use:inview={{ once: true, threshold: 0.15, onchange: (v) => v && (seen = true) }}
	>
		<div class="flex flex-wrap items-baseline gap-x-2 gap-y-1">
			<a
				href="https://crates.io/crates/{crate.name}"
				target="_blank"
				rel="noopener noreferrer"
				class="inline-flex min-h-10 min-w-0 items-center gap-0.5 font-mono text-sm font-bold underline-offset-4 hover:underline sm:min-h-0 md:text-base"
			>
				<span class="break-all">{crate.name}</span>
				<ArrowUpRight class="size-3.5 shrink-0 opacity-60" aria-hidden="true" />
			</a>
			<span class="text-muted-foreground font-mono text-xs">v{crate.version}</span>
			<RegistryBadges crate={crate.name} npm={crate.npm} class="ml-auto" />
		</div>
		<div class="mt-1.5 flex items-center gap-2">
			<span class="track">
				<span class="bar" class:agents style="width: {(crate.downloads / max) * 100}%"></span>
			</span>
			<b class="shrink-0 text-right text-sm tabular-nums">{full(crate.downloads)}</b>
			<span class="text-muted-foreground shrink-0 text-xs">{crateUnit}</span>
		</div>
		<p class="text-muted-foreground mt-1 flex flex-wrap justify-between gap-x-3 text-sm">
			<span>
				{crate.does}{#if crate.owner}<span class="text-foreground/80"
						>{' · '}property of {crate.owner}</span
					>{/if}
			</span>
			<span>{crate.when}</span>
		</p>
	</article>
{/if}

<style>
	.track {
		flex: 1;
		height: 0.6rem;
		overflow: hidden;
		border-radius: 999px;
		background: color-mix(in oklab, var(--foreground) 8%, transparent);
	}
	.bar {
		display: block;
		height: 100%;
		border-radius: 999px;
		background: color-mix(in oklab, var(--foreground) 45%, transparent);
		transform-origin: left;
	}
	.bar.agents {
		background: var(--tertiary);
	}
	.armed .bar {
		transform: scaleX(0);
		transition: transform 800ms cubic-bezier(0.22, 1, 0.36, 1);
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
