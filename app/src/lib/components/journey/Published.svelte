<script lang="ts">
	import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
	import { onMount } from 'svelte';
	import { crates, eraSplit, full, registries } from '$lib/journey/data';
	import { inview } from '$lib/journey/inview';

	/** What is actually published: every crate on crates.io with its downloads, and its npm half. */
	let { class: className = '' }: { class?: string } = $props();

	const max = Math.max(...crates.map((c) => c.downloads));
	const total = crates.reduce((sum, c) => sum + c.downloads, 0);

	let armed = $state(false);
	let seen = $state(false);
	onMount(() => {
		armed = true;
	});
</script>

<div
	class={className}
	class:armed
	class:in={seen}
	use:inview={{ once: true, threshold: 0.15, onchange: (v) => v && (seen = true) }}
>
	<dl class="grid max-w-2xl grid-cols-3 gap-3">
		<div>
			<dd class="gotham-ultra text-4xl leading-none md:text-5xl">{crates.length}</dd>
			<dt class="mt-1 text-sm leading-tight md:text-base">
				<a class="reg" href={registries.crates.href} target="_blank" rel="noopener noreferrer"
					>{registries.crates.label}</a
				>
			</dt>
		</div>
		<div>
			<dd class="gotham-ultra text-4xl leading-none md:text-5xl">{registries.npm.count}</dd>
			<dt class="mt-1 text-sm leading-tight md:text-base">
				<a class="reg" href={registries.npm.href} target="_blank" rel="noopener noreferrer"
					>{registries.npm.label}</a
				>
			</dt>
		</div>
		<div>
			<dd class="gotham-ultra text-4xl leading-none md:text-5xl">{full(total)}</dd>
			<dt class="text-muted-foreground mt-1 text-sm leading-tight md:text-base">
				{registries.downloads.label}
			</dt>
		</div>
	</dl>

	<ol class="mt-8 grid gap-3">
		{#each crates as crate, i (crate.name)}
			<li class="row bg-card/70 rounded-xl border px-4 py-3" style="--i: {i}">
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
					{#if crate.npm}
						<a
							href="https://www.npmjs.com/package/{crate.npm}"
							target="_blank"
							rel="noopener noreferrer"
							title={crate.npm}
							class="npm">npm</a
						>
					{/if}
					<span class="era ml-auto" class:agents={crate.era === 'agents'}
						>{eraSplit[crate.era].label.toLowerCase()}</span
					>
				</div>
				<div class="mt-1.5 flex items-center gap-2">
					<span class="track">
						<span
							class="bar"
							class:agents={crate.era === 'agents'}
							style="width: {(crate.downloads / max) * 100}%"
						></span>
					</span>
					<b class="w-10 shrink-0 text-right text-sm tabular-nums">{full(crate.downloads)}</b>
				</div>
				<p class="text-muted-foreground mt-1 flex flex-wrap justify-between gap-x-3 text-sm">
					<span>{crate.does}</span>
					<span>{crate.when}</span>
				</p>
			</li>
		{/each}
	</ol>
</div>

<style>
	.reg {
		text-decoration: underline;
		text-decoration-color: color-mix(in oklab, var(--foreground) 35%, transparent);
		text-underline-offset: 4px;
	}
	.reg:hover {
		text-decoration-color: var(--primary);
	}
	.npm {
		border-radius: 0.3rem;
		padding: 0 0.4rem;
		font-family: var(--font-mono, ui-monospace, monospace);
		font-size: 0.75rem;
		font-weight: 700;
		line-height: 1.5;
		color: #fff;
		background: #cb3837;
	}
	.era {
		border: 1.5px solid color-mix(in oklab, var(--foreground) 40%, transparent);
		border-radius: 999px;
		padding: 0 0.55rem;
		font-size: 0.8rem;
		font-weight: 700;
		white-space: nowrap;
	}
	.era.agents {
		border-color: var(--tertiary);
		background: var(--tertiary);
		color: var(--tertiary-foreground);
	}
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
		transition-delay: calc(var(--i) * 80ms);
	}
	.armed.in .bar {
		transform: none;
	}
	@media (min-width: 1024px) {
		ol {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.armed .bar {
			transform: none;
			transition: none;
		}
	}
</style>
