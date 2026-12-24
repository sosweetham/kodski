<!-- posts load on demand: the styles go out inside the page, not as a stylesheet that lands after it -->
<svelte:options css="injected" />

<script lang="ts">
	/**
	 * A toy of the idea behind HazyQuill's reader: the page bends to the person reading it.
	 * Paper, type size, line width, typeface and bionic reading (the start of each word in bold).
	 * The passage is made up for this post, and this is not HazyQuill's own reader.
	 */
	const papers = [
		{ name: 'Parchment', bg: '#f3ead7', ink: '#3b2f20' },
		{ name: 'Light', bg: '#ffffff', ink: '#1c1c1e' },
		{ name: 'Sepia', bg: '#e7d8bc', ink: '#4a3a26' },
		{ name: 'Dark', bg: '#17171b', ink: '#d9d9e0' }
	];
	const passage =
		'The lamp had been burning since the second bell. Mara turned the page anyway, because the chapter ended on a door, and nobody sleeps beside a door left open. Outside, the rain kept its own slow count.';
	const words = passage.split(' ').map((word) => {
		const cut = Math.ceil(word.replace(/[^A-Za-z]/g, '').length * 0.45);
		return { head: word.slice(0, cut), tail: word.slice(cut) };
	});

	let paper = $state(0);
	let size = $state(18);
	let width = $state(34);
	let bionic = $state(false);
	let serif = $state(true);
</script>

<figure
	class="not-prose bg-card text-card-foreground my-6 overflow-hidden rounded-lg border p-3 sm:p-4"
>
	<div
		class="page rounded-md border px-4 py-6 sm:px-6"
		style:background={papers[paper].bg}
		style:color={papers[paper].ink}
	>
		<p
			class="m-0 mx-auto"
			style:font-size="{size}px"
			style:max-width="{width}ch"
			style:font-family={serif
				? 'Georgia, "Iowan Old Style", "Times New Roman", serif'
				: 'system-ui, -apple-system, "Segoe UI", sans-serif'}
		>
			{#each words as word, i (i)}{#if bionic}<b>{word.head}</b>{word.tail}{:else}{word.head}{word.tail}{/if}{' '}{/each}
		</p>
	</div>

	<div class="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="paper">
		{#each papers as p, i (p.name)}
			<button
				type="button"
				class="pick"
				class:on={paper === i}
				aria-pressed={paper === i}
				onclick={() => (paper = i)}
			>
				<i style:background={p.bg} style:border-color={p.ink}></i>{p.name}
			</button>
		{/each}
	</div>
	<div class="mt-2 grid gap-x-4 gap-y-1 sm:grid-cols-2">
		<label class="flex flex-col gap-1 text-xs">
			<span class="text-muted-foreground">Text size</span>
			<input type="range" min="15" max="24" step="1" class="h-10 w-full" bind:value={size} />
		</label>
		<label class="flex flex-col gap-1 text-xs">
			<span class="text-muted-foreground">Line width</span>
			<input type="range" min="22" max="60" step="1" class="h-10 w-full" bind:value={width} />
		</label>
	</div>
	<div class="flex flex-wrap gap-x-4 text-sm">
		<label class="flex min-h-10 items-center gap-2">
			<input type="checkbox" bind:checked={bionic} /> Bionic reading
		</label>
		<label class="flex min-h-10 items-center gap-2">
			<input type="checkbox" bind:checked={serif} /> Serif
		</label>
	</div>
	<figcaption class="text-muted-foreground mt-1 text-xs">
		A toy of the idea, with a passage made up for this post. It is not HazyQuill's own reader.
	</figcaption>
</figure>

<style>
	.page {
		transition:
			background-color 0.2s,
			color 0.2s;
	}
	.page p {
		line-height: 1.7;
	}
	.page b {
		font-weight: 700;
	}
	.pick {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		min-height: 2.5rem;
		border: 1px solid var(--border);
		border-radius: 9999px;
		padding-inline: 0.75rem;
		font-size: 0.8125rem;
	}
	.pick:hover {
		background: var(--accent);
	}
	.pick.on {
		border-color: var(--foreground);
		font-weight: 700;
	}
	.pick i {
		width: 0.85rem;
		height: 0.85rem;
		border-radius: 9999px;
		border: 1px solid;
	}
	@media (prefers-reduced-motion: reduce) {
		.page {
			transition: none;
		}
	}
</style>
