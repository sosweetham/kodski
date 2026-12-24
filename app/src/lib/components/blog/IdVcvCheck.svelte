<!-- posts load on demand: the styles go out inside the page, not as a stylesheet that lands after it -->
<svelte:options css="injected" />

<script lang="ts">
	/**
	 * How a VCV gets back to its record, three ways a CV travels: sent as the file, sent renamed, or printed.
	 * The export writes the CV's id into the PDF's metadata; the verify page reads it back out in the browser.
	 * Paper has no metadata, so the page also carries a QR code to the same address.
	 * A drawing of the idea with a made-up id: no PDF is made or read here.
	 */
	import BadgeCheck from '@lucide/svelte/icons/badge-check';

	const id = '4f2a91c0';
	type Way = 'file' | 'renamed' | 'paper';
	const ways: { key: Way; label: string }[] = [
		{ key: 'file', label: 'Send the file' },
		{ key: 'renamed', label: 'Rename it' },
		{ key: 'paper', label: 'Print it' }
	];
	let way = $state<Way>('file');

	const name: Record<Way, string> = {
		file: 'VCV.pdf',
		renamed: 'cv_final_FINAL_v3.pdf',
		paper: 'a sheet of paper'
	};
	const how: Record<Way, string> = {
		file: 'Dropped on the verify page. The browser reads the id out of the file.',
		renamed: 'The id is inside the file, not in its name. Same answer.',
		paper: 'Paper has no metadata. The QR code on the page holds the same address.'
	};

	/** a fixed pattern that only looks like a QR code */
	const dots = Array.from({ length: 49 }, (_, i) => (i * 7 + ((i * i) % 5)) % 3 !== 0);
	const claims = ['Backend Developer, 2022–2024', 'B.E., Electronics', 'First aid certificate'];
</script>

<figure
	class="not-prose bg-card text-card-foreground my-6 overflow-hidden rounded-lg border p-3 sm:p-4"
>
	<div class="flex flex-wrap gap-1.5" role="group" aria-label="how the CV travels">
		{#each ways as w (w.key)}
			<button
				type="button"
				class="h-10 rounded-full border px-3 text-sm font-bold transition-colors {way === w.key
					? 'bg-tertiary text-background border-transparent'
					: 'hover:bg-accent'}"
				aria-pressed={way === w.key}
				onclick={() => (way = w.key)}>{w.label}</button
			>
		{/each}
	</div>

	<div class="mt-3 grid items-stretch gap-3 sm:grid-cols-2">
		<!-- the CV -->
		<div class="sheet rounded-md border p-3" class:paper={way === 'paper'}>
			<div class="flex items-start justify-between gap-3">
				<div class="min-w-0">
					<div class="text-sm font-bold">Ham</div>
					<div class="text-muted-foreground text-xs">Backend Developer</div>
				</div>
				<svg viewBox="0 0 7 7" class="qr size-12 shrink-0" class:lit={way === 'paper'} aria-hidden="true">
					{#each dots as on, i (i)}
						{#if on}<rect x={i % 7} y={Math.floor(i / 7)} width="1" height="1" />{/if}
					{/each}
				</svg>
			</div>
			<ul class="m-0 mt-2 flex list-none flex-col gap-1 p-0 text-xs">
				{#each claims as claim (claim)}
					<li class="flex items-center gap-1.5">
						<BadgeCheck class="signed size-3.5 shrink-0" aria-hidden="true" />
						<span class="min-w-0">{claim}</span>
					</li>
				{/each}
			</ul>
			<div class="meta mt-3 rounded px-2 py-1 font-mono text-xs" class:gone={way === 'paper'}>
				jspdf:metadata = "{id}"
			</div>
			<div class="text-muted-foreground mt-1 font-mono text-xs wrap-anywhere">{name[way]}</div>
		</div>

		<!-- where it leads -->
		<div class="bg-muted/40 flex flex-col gap-2 rounded-md border p-3 text-sm" aria-live="polite">
			<span>{how[way]}</span>
			<code class="to mt-auto block w-fit rounded px-1.5 py-0.5 font-mono text-xs">→ /verify/{id}</code>
			<span class="flex items-center gap-1.5 font-bold">
				<BadgeCheck class="signed size-4 shrink-0" aria-hidden="true" />
				This CV has been Verified!
			</span>
		</div>
	</div>

	<figcaption class="text-muted-foreground mt-2 text-xs">
		A drawing with a made-up id. In the real one the PDF is read in your browser and never uploaded.
	</figcaption>
</figure>

<style>
	.sheet {
		background: var(--background);
	}
	.sheet.paper {
		border-style: dashed;
	}
	.qr {
		fill: var(--muted-foreground);
		opacity: 0.55;
		transition:
			fill 200ms,
			opacity 200ms;
	}
	.qr.lit {
		fill: var(--link);
		opacity: 1;
	}
	.meta {
		color: var(--link);
		background: color-mix(in oklab, var(--primary) 14%, transparent);
	}
	.meta.gone {
		color: var(--muted-foreground);
		background: none;
		text-decoration: line-through;
	}
	.to {
		background: color-mix(in oklab, var(--primary) 14%, transparent);
	}
	figure :global(.signed) {
		color: var(--link);
	}
	@media (prefers-reduced-motion: reduce) {
		.qr {
			transition: none;
		}
	}
</style>
