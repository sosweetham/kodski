<script lang="ts">
	/**
	 * Where a package can be installed from: a crates.io badge and an npm badge, side by side.
	 * `crate` / `npm` are package names; pass `crateHref` / `npmHref` to link somewhere else (a profile).
	 */
	let {
		crate = '',
		npm = '',
		crateHref = '',
		npmHref = '',
		class: className = ''
	}: {
		crate?: string;
		npm?: string;
		crateHref?: string;
		npmHref?: string;
		class?: string;
	} = $props();

	const toCrate = $derived(crateHref || (crate ? `https://crates.io/crates/${crate}` : ''));
	const toNpm = $derived(npmHref || (npm ? `https://www.npmjs.com/package/${npm}` : ''));
</script>

<span class="inline-flex items-center gap-1.5 {className}">
	{#if toCrate}
		<a
			class="badge crates"
			href={toCrate}
			target="_blank"
			rel="noopener noreferrer"
			title={crate || 'crates.io'}>crates.io</a
		>
	{/if}
	{#if toNpm}
		<a class="badge npm" href={toNpm} target="_blank" rel="noopener noreferrer" title={npm || 'npm'}
			>npm</a
		>
	{/if}
</span>

<style>
	.badge {
		border-radius: 0.3rem;
		padding: 0 0.4rem;
		font-family: var(--font-mono, ui-monospace, monospace);
		font-size: 0.75rem;
		font-weight: 700;
		line-height: 1.5;
		white-space: nowrap;
		transition: filter 150ms ease;
	}
	.badge:hover,
	.badge:focus-visible {
		filter: brightness(1.15);
	}
	.crates {
		color: #fff;
		background: #264323;
	}
	.npm {
		color: #fff;
		background: #cb3837;
	}
	/* a comfortable thumb target without growing the badge */
	@media (pointer: coarse) {
		.badge {
			position: relative;
		}
		.badge::after {
			content: '';
			position: absolute;
			inset: -0.7rem -0.2rem;
		}
	}
</style>
