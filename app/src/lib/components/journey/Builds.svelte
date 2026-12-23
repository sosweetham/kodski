<script lang="ts">
	import { onMount } from 'svelte';
	import { builds, ladder, registries } from '$lib/journey/data';
	import { inview } from '$lib/journey/inview';
	import RegistryBadges from './RegistryBadges.svelte';
	import ShotFrame from './ShotFrame.svelte';

	/** What ships since the agents type: a wall instead of a ladder. Numbering carries on from the rungs. */
	let { class: className = '' }: { class?: string } = $props();

	let armed = $state(false);
	let seen = $state(false);
	onMount(() => {
		armed = true;
	});
</script>

<ol
	class="wall {className}"
	class:armed
	class:in={seen}
	use:inview={{ once: true, threshold: 0.1, onchange: (v) => v && (seen = true) }}
>
	{#each builds as build, i (build.title)}
		<li class="build" class:wide={build.wide} style="--i: {i}">
			{#if build.shot}
				<ShotFrame slug={build.shot} />
			{:else}
				<div class="tile rounded-lg border shadow-md">
					{#if build.icon}
						{#if build.themed}
							<img src="/icons/{build.icon}-Light.svg" alt="" loading="lazy" class="dark:hidden" />
							<img
								src="/icons/{build.icon}-Dark.svg"
								alt=""
								loading="lazy"
								class="hidden dark:block"
							/>
						{:else}
							<img src="/icons/{build.icon}.svg" alt="" loading="lazy" />
						{/if}
					{/if}
					<span class="gotham-ultra">{build.tile}</span>
				</div>
			{/if}
			<div class="mt-2">
				<div class="flex flex-wrap items-baseline gap-x-2">
					<span class="gotham-ultra num text-xl leading-none"
						>{String(ladder.length + i + 1).padStart(2, '0')}</span
					>
					<span class="leading-tight font-bold md:text-lg">{build.title}</span>
					{#each build.chips ?? [] as chip (chip)}
						<span class="border-foreground/20 bg-foreground/5 rounded-full border px-2 text-xs"
							>{chip}</span
						>
					{/each}
					{#if build.published}
						<RegistryBadges crateHref={registries.crates.href} npmHref={registries.npm.href} />
					{/if}
				</div>
				<span class="text-muted-foreground text-sm">{build.line}</span>
			</div>
		</li>
	{/each}
</ol>

<style>
	.wall {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.25rem 0.75rem;
	}
	.wide {
		grid-column: span 2;
	}
	.num {
		color: color-mix(in oklab, var(--tertiary) 60%, var(--foreground));
	}
	.tile img {
		width: 1.1em;
		height: 1.1em;
		flex: none;
	}
	.tile {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.35em;
		padding-inline: 0.5rem;
		aspect-ratio: 16 / 10;
		font-size: clamp(1.5rem, 7vw, 2.75rem);
		background: radial-gradient(
			circle at 25% 15%,
			color-mix(in oklab, var(--tertiary) 45%, transparent),
			color-mix(in oklab, var(--primary) 18%, transparent) 75%
		);
	}
	.wide .tile {
		aspect-ratio: 32 / 9;
		font-size: clamp(2.25rem, 11vw, 4.5rem);
	}
	.armed .build {
		opacity: 0;
		transform: translateY(24px);
		transition:
			opacity 500ms ease,
			transform 600ms cubic-bezier(0.22, 1, 0.36, 1);
		transition-delay: calc(var(--i) * 90ms);
	}
	.armed.in .build {
		opacity: 1;
		transform: none;
	}
	@media (min-width: 768px) {
		.wall {
			grid-template-columns: repeat(4, minmax(0, 1fr));
			gap: 1.5rem 1rem;
		}
		.wide .tile {
			aspect-ratio: auto;
			height: 100%;
		}
		.wide {
			display: flex;
			flex-direction: column;
		}
		.wide .tile {
			flex: 1;
			min-height: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.armed .build {
			opacity: 1;
			transform: none;
			transition: none;
		}
	}
</style>
