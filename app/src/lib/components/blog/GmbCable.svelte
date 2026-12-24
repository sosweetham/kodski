<!-- posts load on demand: the styles go out inside the page, not as a stylesheet that lands after it -->
<svelte:options css="injected" />

<script lang="ts">
	import { onDestroy } from 'svelte';

	/**
	 * The route a song took in guilded-music-bot (2021), from its set.py and readme:
	 * a chat command, the top YouTube result, a WAV on disk, a virtual audio cable,
	 * and a Guilded client that believes the cable is a microphone.
	 * One song at a time: ask again while it plays and you are told to wait. No sound is played here.
	 */
	const stops = [
		{ where: 'Guilded chat', what: 'someone types ^play' },
		{ where: 'YouTube', what: 'top result for the words' },
		{ where: 'Disk', what: 'audio saved, turned into a WAV' },
		{ where: 'Cable in', what: 'the WAV plays into a virtual cable' },
		{ where: 'Cable out', what: 'a Guilded client uses it as its mic' },
		{ where: 'Voice channel', what: 'everyone hears the song' }
	];
	const STEP = 900;
	const SONG = 4200;

	let song = $state('lofi beats');
	let at = $state(-1);
	let playing = $state(false);
	let reply = $state('');
	let timers: ReturnType<typeof setTimeout>[] = [];

	function clear() {
		timers.forEach(clearTimeout);
		timers = [];
	}
	function play() {
		const asked = song.trim() || 'lofi beats';
		if (playing) {
			reply = 'Something is playing currently. Wait for your turn pls';
			return;
		}
		clear();
		playing = true;
		reply = `Muzach: yay les go playing ur spicy muzach. Searched for "${asked}".`;
		stops.forEach((_, i) => timers.push(setTimeout(() => (at = i), i * STEP)));
		timers.push(
			setTimeout(
				() => {
					playing = false;
					at = -1;
					reply = 'Song over. The cable is free.';
				},
				stops.length * STEP + SONG
			)
		);
	}
	onDestroy(clear);
</script>

<figure
	class="not-prose bg-card text-card-foreground my-6 overflow-hidden rounded-lg border p-3 sm:p-4"
>
	<form
		class="flex flex-wrap items-end gap-2"
		onsubmit={(e) => {
			e.preventDefault();
			play();
		}}
	>
		<label class="flex min-w-0 flex-1 flex-col gap-1 text-xs">
			<span class="text-muted-foreground">A song</span>
			<span class="bg-background flex h-10 items-center rounded-md border px-2.5 font-mono text-sm">
				<span class="text-muted-foreground">^play&nbsp;</span>
				<input
					class="min-w-0 flex-1 bg-transparent outline-none"
					bind:value={song}
					maxlength="40"
					autocapitalize="off"
					autocomplete="off"
					spellcheck="false"
					aria-label="song name"
				/>
			</span>
		</label>
		<button type="submit" class="bg-tertiary text-background h-10 rounded-full px-4 text-sm font-bold">
			Send
		</button>
	</form>

	<ol class="stops m-0 mt-3 grid list-none gap-1.5 p-0" aria-label="the route a song takes">
		{#each stops as stop, i (stop.where)}
			<li class:on={at >= i} class:now={at === i || (at === stops.length - 1 && i === at)}>
				<span class="n">{i + 1}</span>
				<span class="where">{stop.where}</span>
				<span class="what">{stop.what}</span>
			</li>
		{/each}
	</ol>

	<p class="bg-muted/40 m-0 mt-3 min-h-10 rounded-md border px-3 py-2 text-sm" aria-live="polite">
		{reply || 'Send a song. Then send another while it plays.'}
	</p>
	<figcaption class="text-muted-foreground mt-2 text-xs">
		The route from the 2021 code, sped up. Nothing is searched, downloaded or played here.
	</figcaption>
</figure>

<style>
	.stops {
		grid-template-columns: repeat(auto-fit, minmax(9.5rem, 1fr));
	}
	li {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		column-gap: 0.5rem;
		align-items: baseline;
		border: 1px solid var(--border);
		border-radius: 0.5rem;
		padding: 0.5rem 0.6rem;
		opacity: 0.55;
		transition:
			opacity 0.25s,
			border-color 0.25s,
			background-color 0.25s;
	}
	li.on {
		opacity: 1;
		border-color: color-mix(in oklab, var(--primary) 55%, var(--border));
		background: color-mix(in oklab, var(--primary) 9%, transparent);
	}
	.n {
		grid-row: span 2;
		font-family: var(--font-mono, ui-monospace, monospace);
		font-size: 0.75rem;
		color: var(--muted-foreground);
	}
	.where {
		font-weight: 700;
		font-size: 0.875rem;
	}
	.what {
		font-size: 0.75rem;
		color: var(--muted-foreground);
		line-height: 1.3;
	}
	@media (prefers-reduced-motion: reduce) {
		li {
			transition: none;
		}
	}
</style>
