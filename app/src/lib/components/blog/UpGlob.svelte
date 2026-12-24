<!-- posts load on demand: the styles go out inside the page, not as a stylesheet that lands after it -->
<svelte:options css="injected" />

<script lang="ts">
	/**
	 * SeaweedFS #8052 as a toy: one access rule for the anonymous user, a handful of files, and the
	 * verdict of the old check (trailing star only) next to the new one (S3 style glob).
	 * Both checks are ports of the Go: canDo() before the pull request, and the matcher as it stands
	 * upstream today (star first, the order a later fix settled on).
	 */
	import Lock from '@lucide/svelte/icons/lock';
	import LockOpen from '@lucide/svelte/icons/lock-open';

	const BUCKET = 'syr';
	const ACTION = 'Read';

	const presets = [
		{ label: 'the rule I wanted', rule: 'Read:syr/uploads/user:*/public/*' },
		{ label: 'the rule that worked', rule: 'Read:syr/*' }
	];

	type Row = { key: string; open?: boolean };
	const files: Row[] = [
		{ key: 'uploads/user:ham/public/cat.png', open: true },
		{ key: 'uploads/user:ham/posts/01JH/public/cover.webp', open: true },
		{ key: 'uploads/user:ham/taxes.pdf', open: false },
		{ key: 'backups/db.sql', open: false }
	];

	let rule = $state(presets[0].rule);
	let custom = $state('uploads/user:you/public/');

	/** before: a star only counted as the last character, and everything in front of it was literal */
	function before(act: string, target: string) {
		if (act.endsWith('*')) return target.startsWith(act.slice(0, -1));
		return act === `${ACTION}:${BUCKET}`;
	}

	/** after: `*` is any run of characters (slashes too), `?` is exactly one. Returns what each star ate. */
	function glob(pattern: string, str: string): [number, number][] | null {
		let t = 0;
		let p = 0;
		let star = -1;
		let starAt = 0;
		const spans: [number, number][] = [];
		while (t < str.length) {
			if (p < pattern.length && pattern[p] === '*') {
				star = p;
				starAt = t;
				spans.push([t, t]);
				p++;
			} else if (p < pattern.length && (pattern[p] === '?' || pattern[p] === str[t])) {
				t++;
				p++;
			} else if (star !== -1) {
				p = star + 1;
				starAt++;
				t = starAt;
				spans[spans.length - 1][1] = starAt;
			} else {
				return null;
			}
		}
		while (p < pattern.length && pattern[p] === '*') {
			spans.push([t, t]);
			p++;
		}
		return p === pattern.length ? spans : null;
	}

	function after(act: string, target: string) {
		if (/[*?]/.test(act)) return glob(act, target);
		return act === `${ACTION}:${BUCKET}` ? [] : null;
	}

	type Piece = { text: string; eaten: boolean };
	function pieces(target: string, spans: [number, number][] | null): Piece[] {
		if (!spans) return [{ text: target, eaten: false }];
		const out: Piece[] = [];
		let at = 0;
		for (const [from, to] of spans) {
			if (to <= from) continue;
			if (from > at) out.push({ text: target.slice(at, from), eaten: false });
			out.push({ text: target.slice(from, to), eaten: true });
			at = to;
		}
		if (at < target.length) out.push({ text: target.slice(at), eaten: false });
		return out;
	}

	function dropFront(list: Piece[], count: number): Piece[] {
		const out: Piece[] = [];
		for (const piece of list) {
			const cut = Math.min(count, piece.text.length);
			count -= cut;
			if (cut < piece.text.length) out.push({ ...piece, text: piece.text.slice(cut) });
		}
		return out;
	}

	const rows = $derived(
		[...files, { key: custom.trim() } as Row]
			.filter((f) => f.key)
			.map((f) => {
				const target = `${ACTION}:${BUCKET}/${f.key}`;
				const spans = after(rule.trim(), target);
				return {
					...f,
					was: before(rule.trim(), target),
					now: spans !== null,
					// the row shows bucket/key, without the "Read:" in front
					pieces: dropFront(pieces(target, spans), ACTION.length + 1)
				};
			})
	);

	const judged = $derived(rows.filter((r) => r.open !== undefined));
	const score = (pick: (r: (typeof rows)[number]) => boolean) =>
		judged.filter((r) => pick(r) === r.open).length;

	const literal = $derived.by(() => {
		const act = rule.trim();
		return act.endsWith('*') && /[*?]/.test(act.slice(0, -1)) ? act.slice(0, -1) : '';
	});
</script>

{#snippet verdict(open: boolean, want: boolean | undefined)}
	<span
		class="verdict"
		class:wrong={want !== undefined && open !== want}
		class:right={want !== undefined && open === want}
	>
		{open ? '200' : '403'}
	</span>
{/snippet}

<figure
	class="not-prose bg-card text-card-foreground my-6 overflow-hidden rounded-lg border p-3 sm:p-4"
>
	<label class="text-muted-foreground mb-1 block font-mono text-xs" for="up-glob-rule"
		>s3_config.json · anonymous · actions</label
	>
	<input
		id="up-glob-rule"
		bind:value={rule}
		spellcheck="false"
		autocapitalize="off"
		autocomplete="off"
		class="bg-muted/60 focus-visible:ring-ring h-11 w-full min-w-0 rounded-md border px-3 font-mono text-[13px] outline-none focus-visible:ring-2 sm:text-sm"
	/>
	<div class="mt-2 flex flex-wrap gap-2">
		{#each presets as preset (preset.rule)}
			<button
				type="button"
				class="chip"
				aria-pressed={rule === preset.rule}
				onclick={() => (rule = preset.rule)}>{preset.label}</button
			>
		{/each}
	</div>

	<div class="mt-4 grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-2 gap-y-2">
		<span class="head">a stranger asks for</span>
		<span class="head text-center">before</span>
		<span class="head text-center">after</span>

		{#each rows as row, i (i)}
			<div class="flex min-w-0 items-start gap-2">
				<span
					class="mt-0.5 shrink-0"
					class:text-primary={row.open}
					class:text-muted-foreground={!row.open}
					title={row.open === undefined
						? 'your file'
						: row.open
							? 'meant to be public'
							: 'meant to stay private'}
				>
					{#if row.open}<LockOpen
							class="size-4"
							aria-hidden="true"
						/>{:else if row.open === false}<Lock class="size-4" aria-hidden="true" />{:else}<span
							class="block size-4 text-center font-mono text-xs leading-4">?</span
						>{/if}
				</span>
				{#if row.open === undefined}
					<input
						bind:value={custom}
						aria-label="your own file path"
						spellcheck="false"
						autocapitalize="off"
						autocomplete="off"
						class="bg-muted/60 focus-visible:ring-ring h-10 w-full min-w-0 rounded-md border px-2 font-mono text-xs outline-none focus-visible:ring-2"
					/>
				{:else}
					<span class="path font-mono text-xs leading-relaxed">
						{#each row.pieces as piece, j (j)}{#if piece.eaten}<mark>{piece.text}</mark
								>{:else}{piece.text}{/if}{/each}
					</span>
				{/if}
			</div>
			{@render verdict(row.was, row.open)}
			{@render verdict(row.now, row.open)}
		{/each}

		<span class="text-muted-foreground font-mono text-xs"
			><mark>like this</mark> = what a star swallowed</span
		>
		<span class="tally">{score((r) => r.was)}/{judged.length}</span>
		<span class="tally">{score((r) => r.now)}/{judged.length}</span>
	</div>

	{#if literal}
		<div class="path text-muted-foreground mt-3 font-mono text-xs leading-relaxed">
			before read it as: starts with the exact text
			<span class="text-foreground">"{literal}"</span>
		</div>
	{/if}
</figure>

<style>
	.head,
	.tally {
		font-family: var(--font-mono, ui-monospace, monospace);
		font-size: 0.75rem;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: var(--muted-foreground);
	}
	.tally {
		text-align: center;
		font-size: 12px;
		font-weight: 700;
		color: var(--foreground);
	}
	.chip {
		min-height: 2.5rem;
		border-radius: 999px;
		border: 1px solid var(--border);
		padding: 0 0.9rem;
		font-size: 0.8rem;
		font-weight: 700;
		transition:
			background-color 150ms,
			color 150ms;
	}
	.chip:hover {
		background: var(--accent);
	}
	.chip[aria-pressed='true'] {
		background: var(--primary);
		color: var(--primary-foreground);
		border-color: transparent;
	}
	.verdict {
		display: grid;
		place-items: center;
		min-width: 3rem;
		height: 1.75rem;
		border-radius: 999px;
		border: 1px solid var(--border);
		font-family: var(--font-mono, ui-monospace, monospace);
		font-size: 12px;
		font-weight: 700;
		color: var(--muted-foreground);
		transition:
			background-color 200ms,
			color 200ms;
	}
	.verdict.right {
		border-color: transparent;
		background: color-mix(in oklab, var(--primary) 18%, transparent);
		color: var(--foreground);
	}
	.verdict.wrong {
		border-color: transparent;
		background: var(--destructive);
		color: #fff;
	}
	.path {
		overflow-wrap: anywhere;
	}
	mark {
		border-radius: 3px;
		padding: 0 1px;
		background: color-mix(in oklab, var(--primary) 28%, transparent);
		color: inherit;
	}
	@media (prefers-reduced-motion: reduce) {
		.chip,
		.verdict {
			transition: none;
		}
	}
</style>
