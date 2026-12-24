<!-- posts load on demand: the styles go out inside the page, not as a stylesheet that lands after it -->
<svelte:options css="injected" />

<script lang="ts">
	/**
	 * The ten palettes as tiles, each painted with its own seeds (a tile carries its own data-theme, so the
	 * tokens resolve to that palette). Tap one and the whole site switches, the same call the nav uses.
	 * Under them: the four seeds of the palette you are on, and a few of the tokens mixed from them.
	 */
	import Moon from '@lucide/svelte/icons/moon';
	import Sun from '@lucide/svelte/icons/sun';
	import { mode, toggleMode } from 'mode-watcher';
	import { themes } from '$lib/config';
	import { theme, setTheme } from '$lib/stores/theme.svelte';

	const seeds = ['surface', 'primary', 'secondary', 'tertiary'];
	const mixed = ['background', 'card', 'muted', 'border', 'accent', 'link'];

	const current = $derived(themes.find((t) => t.type === theme.current) ?? themes[0]);
	// undefined on the server: the button only says which way it flips once the browser knows
	const dark = $derived(mode.current === 'dark');
</script>

<figure class="not-prose bg-card text-card-foreground my-6 rounded-lg border p-3 sm:p-4">
	<div class="grid grid-cols-5 gap-1.5 sm:gap-2" role="radiogroup" aria-label="Theme">
		{#each themes as t (t.type)}
			<button
				type="button"
				role="radio"
				aria-checked={theme.current === t.type}
				aria-label={t.name}
				title={t.name}
				data-theme={t.type}
				class="tile"
				onclick={() => setTheme(t.type)}
			>
				<span class="stripe" aria-hidden="true">
					{#each seeds as seed (seed)}<i style:background="var(--{seed})"></i>{/each}
				</span>
				<span class="name"
					><span aria-hidden="true">{t.icon}</span><span class="hidden truncate sm:inline"
						>{t.name}</span
					></span
				>
			</button>
		{/each}
	</div>

	<!-- divs and spans on purpose: the post's own p and li spacing would leak in here -->
	<div class="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
		<span class="flex items-center gap-2 text-sm font-bold">
			<span aria-hidden="true">{current.icon}</span>{current.name}
		</span>
		<span class="flex gap-1" role="img" aria-label="Its four seed colours">
			{#each seeds as seed (seed)}
				<span class="dot" style:background="var(--{seed})" title="--{seed}"></span>
			{/each}
		</span>
		<button
			type="button"
			class="hover:bg-accent ml-auto inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-bold transition-colors"
			onclick={toggleMode}
		>
			{#if dark}<Sun class="size-4" aria-hidden="true" /> light{:else}<Moon
					class="size-4"
					aria-hidden="true"
				/> dark{/if}
		</button>
	</div>

	<div class="mt-3 grid grid-cols-3 gap-x-1.5 gap-y-2 sm:grid-cols-6">
		{#each mixed as token (token)}
			<span class="text-muted-foreground flex min-w-0 flex-col gap-1 font-mono text-xs">
				<span class="chip" style:background="var(--{token})"></span>
				<span class="truncate">{token}</span>
			</span>
		{/each}
	</div>
	<figcaption class="text-muted-foreground mt-3 font-mono text-xs">
		4 seeds in, the rest is color-mix()
	</figcaption>
</figure>

<style>
	.tile {
		display: flex;
		min-width: 0;
		min-height: 3.25rem;
		flex-direction: column;
		overflow: hidden;
		border-radius: 0.5rem;
		border: 1px solid var(--border);
		/* painted with the tile's own palette, not the page's */
		background: var(--background);
		color: var(--foreground);
		outline: 2px solid transparent;
		outline-offset: 2px;
		transition: outline-color 150ms;
	}
	.tile[aria-checked='true'] {
		outline-color: var(--link);
	}
	.tile:focus-visible {
		outline-color: var(--ring);
	}
	.stripe {
		display: grid;
		flex: 1;
		min-height: 1.5rem;
		grid-template-columns: repeat(4, 1fr);
	}
	.name {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.3rem;
		padding: 0.2rem 0.35rem;
		font-size: 0.75rem;
		line-height: 1.6;
	}
	.dot {
		width: 1.25rem;
		height: 1.25rem;
		border-radius: 999px;
		border: 1px solid color-mix(in oklab, var(--foreground) 25%, transparent);
	}
	.chip {
		display: block;
		height: 1.75rem;
		border-radius: 0.375rem;
		border: 1px solid color-mix(in oklab, var(--foreground) 25%, transparent);
	}
	@media (prefers-reduced-motion: reduce) {
		.tile {
			transition: none;
		}
	}
</style>
