<!-- posts load on demand: the styles go out inside the page, not as a stylesheet that lands after it -->
<svelte:options css="injected" />

<script lang="ts">
	/**
	 * A toy Sloppy graph, with this site as the project. Every note has a Folgezettel address that says what
	 * it sprang out of, and the leaves point at a file. Pick a file (or a note) and the line of notes behind
	 * it lights up: that line is what an agent gets when it asks why before it edits.
	 * The notes are true of this repo; the graph itself is drawn for the post, it is not a Sloppy export.
	 */
	interface Note {
		at: string;
		says: string;
		x: number;
		y: number;
		file?: string;
	}
	const notes: Note[] = [
		{ at: '1', says: 'A portfolio that moves: 3D, pets and memes.', x: 30, y: 68 },
		{ at: '1a', says: 'Every 3D logo is its own WebGL canvas.', x: 112, y: 42 },
		{
			at: '1a1',
			says: 'Phones allow a handful of canvases, so one that scrolls away is let go.',
			x: 200,
			y: 26,
			file: 'ThreeD/near-viewport.ts'
		},
		{
			at: '1a2',
			says: 'A desktop keeps them and only pauses them. Coming back costs nothing.',
			x: 200,
			y: 58,
			file: 'ThreeD/queue.ts'
		},
		{ at: '1b', says: 'The globe is text in a pre tag.', x: 112, y: 98 },
		{
			at: '1b1',
			says: 'A slow turn needs no more than 20 frames a second.',
			x: 200,
			y: 98,
			file: 'AsciiGlobe.svelte'
		},
		{ at: '2', says: 'The navbar pets run themselves.', x: 30, y: 136 },
		{
			at: '2a',
			says: 'Each one rolls dice to pick what it does next.',
			x: 112,
			y: 136,
			file: 'pets/Pet.svelte'
		}
	];
	const files = notes.filter((n) => n.file);

	/** `1a1` springs out of `1a`, which springs out of `1`: drop the last run of letters or digits */
	const parentOf = (at: string) => at.replace(/(\d+|[a-z]+)$/, '');
	const byAt = (at: string) => notes.find((n) => n.at === at);

	let picked = $state('1a2');
	/** the picked note and everything it sprang out of, root first */
	const line = $derived.by(() => {
		const out: Note[] = [];
		for (let at = picked; at; at = parentOf(at)) {
			const note = byAt(at);
			if (note) out.unshift(note);
		}
		return out;
	});
	const lit = $derived(new Set(line.map((n) => n.at)));
</script>

<figure
	class="not-prose bg-card text-card-foreground my-6 overflow-hidden rounded-lg border p-3 sm:p-4"
>
	<div class="text-muted-foreground mb-2 text-xs">An agent is about to edit…</div>
	<div class="flex flex-wrap gap-1.5" role="group" aria-label="the file being edited">
		{#each files as f (f.at)}
			<button
				type="button"
				class="h-10 rounded-full border px-3 font-mono text-xs transition-colors {picked === f.at
					? 'bg-tertiary text-background border-transparent font-bold'
					: 'hover:bg-accent'}"
				aria-pressed={picked === f.at}
				onclick={() => (picked = f.at)}>{f.file}</button
			>
		{/each}
	</div>

	<div class="mt-3 grid gap-3 sm:grid-cols-2">
		<svg viewBox="0 0 240 150" class="graph bg-muted/40 w-full rounded-md border" role="group">
			<title>The notes as a graph, each under what it sprang out of</title>
			{#each notes as n (n.at)}
				{@const up = byAt(parentOf(n.at))}
				{#if up}
					<line
						x1={up.x}
						y1={up.y}
						x2={n.x}
						y2={n.y}
						class="edge"
						class:lit={lit.has(n.at) && lit.has(up.at)}
					/>
				{/if}
			{/each}
			{#each notes as n (n.at)}
				<g
					class="note"
					class:lit={lit.has(n.at)}
					class:picked={picked === n.at}
					role="button"
					tabindex="0"
					aria-label="note {n.at}: {n.says}"
					aria-pressed={picked === n.at}
					onclick={() => (picked = n.at)}
					onkeydown={(e) => {
						if (e.key === 'Enter' || e.key === ' ') {
							e.preventDefault();
							picked = n.at;
						}
					}}
				>
					<!-- a finger-sized target around a small dot -->
					<circle cx={n.x} cy={n.y} r="16" class="hit" />
					<circle cx={n.x} cy={n.y} r="6" class="dot" />
					<text x={n.x} y={n.y - 10} text-anchor="middle">{n.at}</text>
				</g>
			{/each}
		</svg>

		<ol class="why m-0 flex list-none flex-col gap-2 p-0 text-sm" aria-live="polite">
			{#each line as n (n.at)}
				<li class="flex gap-2">
					<b class="at font-mono text-xs">{n.at}</b>
					<span class="min-w-0">
						{n.says}
						{#if n.file}
							<code class="file mt-1 block w-fit rounded px-1.5 py-0.5 font-mono text-xs wrap-anywhere"
								>→ {n.file}</code
							>
						{/if}
					</span>
				</li>
			{/each}
		</ol>
	</div>

	<figcaption class="text-muted-foreground mt-2 text-xs">
		A toy graph of this site. The addresses do the work: <code class="font-mono">1a2</code> came out of
		<code class="font-mono">1a</code>, which came out of <code class="font-mono">1</code>.
	</figcaption>
</figure>

<style>
	.graph {
		aspect-ratio: 240 / 150;
	}
	.edge {
		stroke: var(--muted-foreground);
		stroke-width: 1;
		opacity: 0.35;
		transition:
			opacity 200ms,
			stroke 200ms;
	}
	.edge.lit {
		stroke: var(--link);
		stroke-width: 2;
		opacity: 1;
	}
	.note {
		cursor: pointer;
		outline: none;
	}
	.note .hit {
		fill: transparent;
	}
	.note .dot {
		fill: var(--muted-foreground);
		opacity: 0.55;
		transition:
			fill 200ms,
			opacity 200ms;
	}
	.note text {
		fill: var(--muted-foreground);
		font:
			600 9px ui-monospace,
			monospace;
	}
	.note.lit .dot {
		fill: var(--link);
		opacity: 1;
	}
	.note.lit text {
		fill: var(--foreground);
	}
	.note.picked .dot {
		stroke: var(--foreground);
		stroke-width: 2;
	}
	.note:focus-visible .hit {
		stroke: var(--ring);
		stroke-width: 2;
	}
	.at {
		flex: none;
		min-width: 2.25rem;
		padding-top: 0.15rem;
		color: var(--link);
	}
	.file {
		background: color-mix(in oklab, var(--primary) 14%, transparent);
	}
	@media (prefers-reduced-motion: reduce) {
		.edge,
		.note .dot {
			transition: none;
		}
	}
</style>
