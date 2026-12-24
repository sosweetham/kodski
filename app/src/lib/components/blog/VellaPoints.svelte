<!-- posts load on demand: the styles go out inside the page, not as a stylesheet that lands after it -->
<svelte:options css="injected" />

<script lang="ts">
	/**
	 * vella's economy, redone from its bot.py (2020): every message is a point, 50 points buy a meme template,
	 * and the "database" is register.json, which gets one more whole line every time anyone says anything.
	 * Nothing is sent anywhere.
	 */
	type Line = { who: 'you' | 'vella'; text: string };
	const COST = 50;
	const chatter = [
		'anyone alive?',
		'gm',
		'who is up for Fall Guys',
		'this server is so quiet',
		'fine, I will talk to the bot'
	];

	let points = $state(46);
	let lines = $state(1);
	let said = $state(0);
	let log = $state<Line[]>([{ who: 'vella', text: 'Every message you send is a point.' }]);

	function send(text: string, reply?: (now: number) => string) {
		// commands are messages too: the point lands before the bot reads what you said
		points += 1;
		lines += 1;
		const next: Line[] = [{ who: 'you', text }];
		if (reply) next.push({ who: 'vella', text: reply(points) });
		log = [...log, ...next].slice(-5);
	}
	const talk = () => send(chatter[said++ % chatter.length]);
	const ask = () => send('^points', (now) => `You have ${now} points!`);
	function redeem() {
		send('^redeem template', (now) => {
			if (now < COST) return `You require ${COST} points for this redeem`;
			points -= COST;
			return "Here's your template! (a meme template would be attached)";
		});
	}
</script>

<figure
	class="not-prose bg-card text-card-foreground my-6 overflow-hidden rounded-lg border p-3 sm:p-4"
>
	<div class="grid gap-3 sm:grid-cols-[1fr_11rem]">
		<ol class="chat bg-muted/40 m-0 flex min-h-44 list-none flex-col justify-end gap-1.5 rounded-md border p-3" aria-live="polite">
			{#each log as line, i (i + line.text)}
				<li class={line.who}>
					<span class="who">{line.who === 'you' ? 'you' : 'vella'}</span>
					<span class="text">{line.text}</span>
				</li>
			{/each}
		</ol>
		<dl class="m-0 grid grid-cols-2 content-start gap-2 text-sm sm:grid-cols-1">
			<div class="bg-muted/40 rounded-md border p-2.5">
				<dt class="text-muted-foreground text-xs">your points</dt>
				<dd class="m-0 text-2xl font-bold tabular-nums">{points}</dd>
			</div>
			<div class="bg-muted/40 rounded-md border p-2.5">
				<dt class="text-muted-foreground text-xs">lines in register.json</dt>
				<dd class="m-0 text-2xl font-bold tabular-nums">{lines}</dd>
			</div>
		</dl>
	</div>
	<div class="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="things to send">
		<button type="button" class="act" onclick={talk}>Say something</button>
		<button type="button" class="act font-mono" onclick={ask}>^points</button>
		<button type="button" class="act font-mono" onclick={redeem}>^redeem template</button>
	</div>
	<figcaption class="text-muted-foreground mt-2 text-xs">
		The rules from the 2020 code: a point a message, {COST} for a template, a new line in the file
		every time. Nothing leaves this page.
	</figcaption>
</figure>

<style>
	.chat li {
		display: flex;
		gap: 0.5rem;
		font-size: 0.875rem;
		line-height: 1.35;
	}
	.who {
		flex: none;
		width: 2.75rem;
		font-family: var(--font-mono, ui-monospace, monospace);
		font-size: 0.75rem;
		padding-top: 0.1rem;
		color: var(--muted-foreground);
	}
	.vella .who {
		color: var(--link);
		font-weight: 700;
	}
	.text {
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.act {
		min-height: 2.5rem;
		border: 1px solid var(--border);
		border-radius: 9999px;
		padding-inline: 0.85rem;
		font-size: 0.8125rem;
		transition: background-color 0.15s;
	}
	.act:hover {
		background: var(--accent);
	}
</style>
