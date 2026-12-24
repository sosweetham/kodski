<!-- posts load on demand: the styles go out inside the page, not as a stylesheet that lands after it -->
<svelte:options css="injected" />

<script lang="ts">
	/**
	 * OpenVoiceAssistant's ears, redone in the browser from its main.py and lowerUtils.py (2020):
	 * the sentence only counts if the assistant's name is in it, a command is a list of phrases and the first one
	 * found inside the sentence wins, the rest of the sentence is the argument, and a device name is matched
	 * to the closest Chromecast it knows (Python's difflib ratio).
	 * The phrases are the real ones. Nothing is listened to, searched or cast here.
	 */
	const commands = [
		{
			key: 'dictionary',
			does: 'Looks the word up and reads it out.',
			phrases: ['what is the meaning of', 'meaning of', 'what is the definition of', 'what is', 'define']
		},
		{
			key: 'web',
			does: 'Reads out the top DuckDuckGo result.',
			phrases: ['search the web for', 'search the web', 'search on the internet', 'search internet']
		},
		{
			key: 'youtube',
			does: 'Opens the top video in your browser.',
			phrases: ['search youtube for', 'search on youtube for', 'search youtube', 'search yt']
		},
		{ key: 'cast', does: 'Finds the video and plays it on the TV.', phrases: ['connect to', 'cast'] },
		{ key: 'news', does: 'Reads the headlines.', phrases: ['get news', 'latest news', 'news flash'] },
		{ key: 'music', does: 'Plays the song.', phrases: ['play song', 'play the song', 'play music'] },
		{ key: 'math', does: 'Does the sum out loud.', phrases: ['math'] }
	];
	const devices = ['Living Room TV', 'Bedroom speaker', 'Kitchen display'];
	const toDevice = ['to my device', 'on the device', 'on device', 'to device'];

	/** difflib.SequenceMatcher(None, a, b).ratio(), without its junk rules: twice the matched letters over all letters */
	function matched(a: string, b: string): number {
		let best = 0;
		let ai = 0;
		let bi = 0;
		for (let i = 0; i < a.length; i++) {
			for (let j = 0; j < b.length; j++) {
				let k = 0;
				while (i + k < a.length && j + k < b.length && a[i + k] === b[j + k]) k++;
				if (k > best) [best, ai, bi] = [k, i, j];
			}
		}
		if (!best) return 0;
		return (
			best + matched(a.slice(0, ai), b.slice(0, bi)) + matched(a.slice(ai + best), b.slice(bi + best))
		);
	}
	const ratio = (a: string, b: string) =>
		a.length + b.length ? (2 * matched(a, b)) / (a.length + b.length) : 0;

	let name = $state('nova');
	let said = $state('nova search youtube for lofi beats');
	const presets = $derived([
		`${name} define serendipity`,
		`${name} search youtube for lofi beats`,
		`${name} cast lofi beats to my device livng room`,
		'define serendipity'
	]);

	const heard = $derived.by(() => {
		const text = said.toLowerCase().trim();
		const who = name.toLowerCase().trim();
		if (!text) return { text, state: 'empty' as const };
		if (!who || !text.includes(who)) return { text, state: 'deaf' as const };
		const rest = text.split(who).slice(1).join(who);
		for (const command of commands) {
			const phrase = command.phrases.find((p) => rest.includes(p));
			if (!phrase) continue;
			// the longer side of the phrase is what you were asking about
			const [before, ...after] = rest.split(phrase);
			const tail = after.join(phrase);
			let argument = (before.length > tail.length ? before : tail).trim();
			let device: { said: string; picked: string; score: number } | undefined;
			if (command.key === 'cast') {
				const cut = toDevice.find((c) => argument.includes(c));
				if (cut) {
					const [video, where] = argument.split(cut);
					argument = video.trim();
					const spoken = where.trim();
					const picked = devices
						.map((d) => ({ d, score: ratio(d.toLowerCase(), spoken) }))
						.sort((a, b) => b.score - a.score)[0];
					device = { said: spoken, picked: picked.d, score: picked.score };
				}
			}
			return { text, state: 'done' as const, command, phrase, argument, device };
		}
		return { text, state: 'lost' as const };
	});
</script>

<figure
	class="not-prose bg-card text-card-foreground my-6 overflow-hidden rounded-lg border p-3 sm:p-4"
>
	<div class="grid gap-2 sm:grid-cols-[8rem_1fr]">
		<label class="flex flex-col gap-1 text-xs">
			<span class="text-muted-foreground">Its name</span>
			<input
				class="bg-background h-10 rounded-md border px-2.5 font-mono text-sm"
				bind:value={name}
				maxlength="16"
				autocapitalize="off"
				autocomplete="off"
				spellcheck="false"
			/>
		</label>
		<label class="flex flex-col gap-1 text-xs">
			<span class="text-muted-foreground">What the microphone heard</span>
			<input
				class="bg-background h-10 rounded-md border px-2.5 font-mono text-sm"
				bind:value={said}
				maxlength="80"
				autocapitalize="off"
				autocomplete="off"
				spellcheck="false"
			/>
		</label>
	</div>
	<div class="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="things to say">
		{#each presets as preset (preset)}
			<button
				type="button"
				class="min-h-10 rounded-full border px-3 text-left font-mono text-xs transition-colors {said ===
				preset
					? 'bg-tertiary text-background border-transparent font-bold'
					: 'hover:bg-accent'}"
				aria-pressed={said === preset}
				onclick={() => (said = preset)}>{preset}</button
			>
		{/each}
	</div>

	<dl
		class="steps bg-muted/40 m-0 mt-3 grid min-h-36 content-start gap-x-3 gap-y-1.5 rounded-md border p-3 text-sm"
		aria-live="polite"
	>
		{#if heard.state === 'empty'}
			<dt>…</dt>
			<dd>Say something.</dd>
		{:else if heard.state === 'deaf'}
			<dt>name</dt>
			<dd>Not in there. It stays quiet: that was not for it.</dd>
		{:else if heard.state === 'lost'}
			<dt>name</dt>
			<dd>Heard it.</dd>
			<dt>phrase</dt>
			<dd>None of its phrases are in that. Nothing happens.</dd>
		{:else}
			<dt>name</dt>
			<dd>Heard it.</dd>
			<dt>phrase</dt>
			<dd><code class="hit">'{heard.phrase}'</code> → <b>{heard.command.key}</b></dd>
			<dt>about</dt>
			<dd><code class="hit">{heard.argument || '(nothing)'}</code></dd>
			{#if heard.device}
				<dt>device</dt>
				<dd>
					heard <code class="miss">{heard.device.said || '(nothing)'}</code>, closest is
					<b>{heard.device.picked}</b>
					<span class="text-muted-foreground tabular-nums">({heard.device.score.toFixed(2)})</span>
				</dd>
			{/if}
			<dt>then</dt>
			<dd>{heard.command.does}</dd>
		{/if}
	</dl>

	<figcaption class="text-muted-foreground mt-2 text-xs">
		The matching from the 2020 code, with its real phrases. Type your own. Nothing is searched or
		cast from here.
	</figcaption>
</figure>

<style>
	.steps {
		grid-template-columns: auto minmax(0, 1fr);
	}
	dt {
		color: var(--muted-foreground);
		font-family: var(--font-mono, ui-monospace, monospace);
		font-size: 0.75rem;
		padding-top: 0.15rem;
	}
	dd {
		margin: 0;
		min-width: 0;
		overflow-wrap: anywhere;
	}
	code {
		border-radius: 0.25rem;
		padding: 0.05rem 0.35rem;
		font-family: var(--font-mono, ui-monospace, monospace);
		font-size: 0.8125rem;
	}
	.hit {
		color: var(--link);
		background: color-mix(in oklab, var(--primary) 14%, transparent);
	}
	.miss {
		color: var(--destructive);
		background: color-mix(in oklab, var(--destructive) 12%, transparent);
	}
</style>
