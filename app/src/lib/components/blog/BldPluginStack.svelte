<!-- posts load on demand: the styles go out inside the page, not as a stylesheet that lands after it -->
<svelte:options css="injected" />

<script lang="ts">
	/**
	 * The one shape all four plugins share, traced with the real names from each repo: the JS call,
	 * the invoke string it sends, the method the Rust core forwards to, and what answers on each OS.
	 * The crate card under it is the journey one, so the numbers stay in data.ts.
	 */
	import CrateCard from '$lib/components/journey/CrateCard.svelte';

	const plugins = [
		{
			tab: 'liveness',
			crate: 'tauri-plugin-rekognition-liveness',
			js: 'detectLiveness({ sessionId, … })',
			command: 'rekognition-liveness|detect_liveness',
			method: 'detectLiveness',
			swift: 'Amplify Face Liveness, SwiftUI',
			kotlin: 'Amplify Face Liveness, Compose',
			desktop: 'says success without looking'
		},
		{
			tab: 'health',
			crate: 'tauri-plugin-health',
			js: "queryAggregated({ metric: 'steps', … })",
			command: 'health|query_aggregated',
			method: 'queryAggregated',
			swift: 'HealthKit',
			kotlin: 'Health Connect',
			desktop: 'available: false'
		},
		{
			tab: 'system-components',
			crate: 'tauri-plugin-system-components',
			js: 'configureTabBar({ items })',
			command: 'system-components|configure_tab_bar',
			method: 'configureTabBar',
			swift: 'UITabBar, UIKit',
			kotlin: 'Material 3, Jetpack Compose',
			desktop: 'macOS: AppKit glass. Others: rejects'
		},
		{
			tab: 'sharehub',
			crate: 'tauri-plugin-sharehub',
			js: "shareText('hi')",
			command: 'sharehub|share_text',
			method: 'shareText',
			swift: 'UIActivityViewController',
			kotlin: 'ACTION_SEND intent',
			desktop: 'macOS + Windows share out. Linux: no-op'
		}
	];

	let picked = $state(0);
	const p = $derived(plugins[picked]);
</script>

<figure
	class="not-prose bg-card text-card-foreground my-6 overflow-hidden rounded-lg border p-3 sm:p-4"
>
	<div class="grid grid-cols-2 gap-1.5 sm:grid-cols-4" role="group" aria-label="plugin">
		{#each plugins as plugin, i (plugin.crate)}
			<button
				type="button"
				class="min-h-10 min-w-0 rounded-full border px-3 py-1 font-mono text-xs leading-none font-bold transition-colors {picked ===
				i
					? 'bg-primary text-primary-foreground border-transparent'
					: 'hover:bg-accent'}"
				aria-pressed={picked === i}
				onclick={() => (picked = i)}
			>
				{plugin.tab}
			</button>
		{/each}
	</div>

	{#key picked}
		<div class="stack mt-3">
			<div class="layer" style="--i: 0">
				<span class="tag">js · your web page</span>
				<code class="wrap-anywhere">await {p.js}</code>
			</div>
			<div class="pipe" style="--i: 1">invoke('plugin:{p.command}')</div>
			<div class="layer core" style="--i: 2">
				<span class="tag">rust · the core</span>
				<code class="wrap-anywhere">run_mobile_plugin("{p.method}")</code>
			</div>
			<div class="grid grid-cols-2 gap-2">
				<div class="layer" style="--i: 3">
					<span class="tag">swift · ios</span>
					<span class="text-sm leading-tight font-bold wrap-anywhere">{p.swift}</span>
				</div>
				<div class="layer" style="--i: 3">
					<span class="tag">kotlin · android</span>
					<span class="text-sm leading-tight font-bold wrap-anywhere">{p.kotlin}</span>
				</div>
			</div>
			<div class="text-muted-foreground font-mono text-xs" style="--i: 4">
				desktop → {p.desktop}
			</div>
		</div>
	{/key}

	<div class="crate mt-3">
		<CrateCard name={p.crate} agents />
	</div>
</figure>

<style>
	.stack {
		display: grid;
		gap: 0.375rem;
	}
	.layer {
		display: flex;
		flex-direction: column;
		gap: 0.125rem;
		min-width: 0;
		border: 1px solid var(--border);
		border-radius: calc(var(--radius) - 2px);
		padding: 0.5rem 0.625rem;
		animation: lit 700ms ease both;
		animation-delay: calc(var(--i) * 160ms);
	}
	.layer.core {
		border-color: var(--primary);
		background: color-mix(in oklab, var(--primary) 7%, transparent);
	}
	.layer code {
		font-family: var(--font-mono, ui-monospace, monospace);
		font-size: 12px;
	}
	.pipe {
		justify-self: center;
		max-width: 100%;
		overflow-wrap: anywhere;
		text-align: center;
		font-family: var(--font-mono, ui-monospace, monospace);
		font-size: 0.75rem;
		color: var(--tertiary);
		animation: lit 700ms ease both;
		animation-delay: calc(var(--i) * 160ms);
	}
	.pipe::before {
		content: '↓ ';
	}
	.tag {
		font-family: var(--font-mono, ui-monospace, monospace);
		font-size: 0.75rem;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: var(--muted-foreground);
	}
	/* the journey card brings a <p>: keep the post's paragraph spacing out of it */
	.crate :global(p) {
		margin-top: 0.25rem !important;
	}
	@keyframes lit {
		from {
			opacity: 0.25;
			transform: translateY(-4px);
		}
		40% {
			box-shadow: 0 0 0 2px color-mix(in oklab, var(--tertiary) 55%, transparent);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.layer,
		.pipe {
			animation: none;
		}
	}
</style>
