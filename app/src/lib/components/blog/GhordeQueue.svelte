<!-- posts load on demand: the styles go out inside the page, not as a stylesheet that lands after it -->
<svelte:options css="injected" />

<script lang="ts">
	import { onDestroy } from 'svelte';

	/**
	 * What a ghorde request looked like from the chat (2023), from the bot's diffusion command:
	 * one reply, edited again and again with where you are in Stable Horde's queue, until the picture lands.
	 * The real bot refreshed every 5 seconds; this one is sped up. Nothing is generated: the "art" is a
	 * gradient worked out from the letters of the prompt.
	 */
	const TICK = 700;

	let prompt = $state('a corgi in a spacesuit');
	let asked = $state('');
	let update = $state(0);
	let queue = $state(0);
	let wait = $state(0);
	let phase = $state<'idle' | 'waiting' | 'processing' | 'done'>('idle');
	let timer: ReturnType<typeof setInterval> | undefined;

	const seed = $derived([...asked].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7));
	const art = $derived(
		`conic-gradient(from ${seed % 360}deg at ${30 + (seed % 40)}% ${35 + ((seed >> 3) % 30)}%, ` +
			`hsl(${seed % 360} 80% 60%), hsl(${(seed >> 4) % 360} 75% 55%), hsl(${(seed >> 8) % 360} 85% 65%), hsl(${seed % 360} 80% 60%))`
	);

	function stop() {
		if (timer) clearInterval(timer);
		timer = undefined;
	}
	function ask() {
		stop();
		asked = prompt.trim() || 'a corgi in a spacesuit';
		update = 0;
		queue = 3 + (asked.length % 4);
		wait = queue * 12 + 9;
		phase = 'waiting';
		timer = setInterval(() => {
			update += 1;
			if (queue > 0) {
				queue -= 1;
				wait = Math.max(9, wait - 12);
				if (queue === 0) phase = 'processing';
			} else if (wait > 0) {
				wait = Math.max(0, wait - 5);
			} else {
				phase = 'done';
				stop();
			}
		}, TICK);
	}
	onDestroy(stop);
</script>

<figure
	class="not-prose bg-card text-card-foreground my-6 overflow-hidden rounded-lg border p-3 sm:p-4"
>
	<form
		class="flex flex-wrap items-end gap-2"
		onsubmit={(e) => {
			e.preventDefault();
			ask();
		}}
	>
		<label class="flex min-w-0 flex-1 flex-col gap-1 text-xs">
			<span class="text-muted-foreground">A prompt</span>
			<span class="bg-background flex h-10 items-center rounded-md border px-2.5 font-mono text-sm">
				<span class="text-muted-foreground">diff&nbsp;</span>
				<input
					class="min-w-0 flex-1 bg-transparent outline-none"
					bind:value={prompt}
					maxlength="60"
					autocapitalize="off"
					autocomplete="off"
					spellcheck="false"
					aria-label="prompt"
				/>
			</span>
		</label>
		<button type="submit" class="bg-tertiary text-background h-10 rounded-full px-4 text-sm font-bold">
			Send
		</button>
	</form>

	<div class="embed mt-3 rounded-md border p-3" class:done={phase === 'done'} aria-live="polite">
		<p class="m-0 text-sm font-bold">🎨 Diffusion!</p>
		{#if phase === 'idle'}
			<p class="text-muted-foreground m-0 mt-1 text-sm">Send a prompt and watch one message get edited.</p>
		{:else if phase === 'done'}
			<p class="m-0 mt-1 text-sm">Your art is ready!</p>
			<div class="art mt-2 rounded-md" style:background={art} role="img" aria-label="a gradient standing in for the picture"></div>
			<p class="text-muted-foreground m-0 mt-2 font-mono text-xs">Prompt: {asked}</p>
		{:else}
			<p class="m-0 mt-1 text-sm">
				Request recieved! Refreshing every 5 seconds. <b>Update: {update}</b>
			</p>
			<dl class="m-0 mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-4">
				<div><dt>Queue position</dt><dd>{queue}</dd></div>
				<div><dt>Wait time</dt><dd>{wait}s</dd></div>
				<div><dt>Processing</dt><dd>{phase === 'processing' ? 1 : 0}</dd></div>
				<div><dt>Done</dt><dd>0</dd></div>
			</dl>
		{/if}
	</div>
	<figcaption class="text-muted-foreground mt-2 text-xs">
		The same edited message as 2023, sped up. Nothing is generated: the picture is a gradient made
		from the letters of your prompt.
	</figcaption>
</figure>

<style>
	.embed {
		min-height: 9.5rem;
		border-left: 4px solid var(--chart-4, var(--primary));
		background: color-mix(in oklab, var(--muted) 40%, transparent);
	}
	.embed.done {
		border-left-color: var(--primary);
	}
	dt {
		font-size: 0.75rem;
		color: var(--muted-foreground);
	}
	dd {
		margin: 0;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}
	.art {
		aspect-ratio: 16 / 9;
		max-width: 20rem;
	}
</style>
