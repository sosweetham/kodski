<!-- posts load on demand: the styles go out inside the page, not as a stylesheet that lands after it -->
<svelte:options css="injected" />

<script lang="ts">
	/**
	 * Toy copy of how Slyng shows a name. The chat server keeps a DID and a home URL per person and
	 * nothing else: a message travels as { sender_id, content }, the client looks the face up on the
	 * sender's own Syr instance and caches it, and a watcher polls a cheap hash there (every 30 s for
	 * real, 3 s here) to broadcast PROFILE_UPDATE when it moves. Hosts and people are made up.
	 */
	import { onDestroy } from 'svelte';
	import { SvelteMap } from 'svelte/reactivity';
	import Send from '@lucide/svelte/icons/send';
	import Pencil from '@lucide/svelte/icons/pencil';

	const OP = { MESSAGE_CREATE: 20, PROFILE_UPDATE: 52 };
	const POLL = 3;

	const people = [
		{
			did: 'did:syr:z6Mk…7Qp',
			host: 'alpha.example',
			avatar: '/emojis/vibingkirby.gif',
			names: ['Ham', 'Ham (afk)', 'not Ham', 'Sir Ham']
		},
		{
			did: 'did:syr:z6Mk…dR4',
			host: 'beta.example',
			avatar: '/emojis/KannaSip.png',
			names: ['Kanna']
		}
	];
	const lines = ['who renamed me', 'works on my server', 'ship it', 'brb, federating', 'gm'];

	/** what each home server says right now: the only place a name lives */
	let atHome = $state([0, 0]);
	/** the client's cache: did -> name, or 'loading' while it asks the home server */
	const cache = new SvelteMap<string, string>([[people[0].did, people[0].names[0]]]);
	let messages = $state([{ id: 1, who: 0, text: 'gm' }]);
	let nextId = 2;
	/** the second person speaks first, so the first send shows a lookup */
	let sends = 1;
	/** bumping a number replays that wire's packet: [alpha, beta, the websocket] */
	let pulse = $state([0, 0, 0]);
	let frame = $state('');
	let note = $state('The chat server stores two DIDs and two URLs. No names.');
	let countdown = $state(0);

	const calm = () =>
		typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
	let timers: ReturnType<typeof setTimeout>[] = [];
	const later = (ms: number, fn: () => void) => timers.push(setTimeout(fn, calm() ? 0 : ms));
	onDestroy(() => timers.forEach(clearTimeout));

	/** ask the sender's home server who they are, then remember it */
	const resolve = (who: number, after = 0) => {
		const p = people[who];
		later(after, () => {
			cache.set(p.did, 'loading');
			pulse[who] += 1;
			note = `GET ${p.host}/.well-known/syr/… → profile, through the chat server's proxy`;
		});
		later(after + 900, () => cache.set(p.did, p.names[atHome[who]]));
	};

	const sendMessage = () => {
		const who = sends++ % 2;
		const p = people[who];
		messages = [...messages, { id: nextId++, who, text: lines[sends % lines.length] }].slice(-4);
		pulse[2] += 1;
		frame = `{ op: ${OP.MESSAGE_CREATE}, d: { sender_id: '${p.did}', content } }`;
		if (cache.has(p.did)) {
			note = 'A message is a DID and some text. That face is already cached.';
		} else {
			note = 'A message is a DID and some text. Whose DID is that?';
			resolve(who, 500);
		}
	};

	const rename = () => {
		if (countdown) return;
		atHome[0] = (atHome[0] + 1) % people[0].names.length;
		note = `Renamed on ${people[0].host}. The chat has no idea yet.`;
		countdown = POLL;
		for (let s = 1; s < POLL; s++) later(s * 1000, () => (countdown = POLL - s));
		later(POLL * 1000, () => {
			countdown = 0;
			pulse[0] += 1;
			pulse[1] += 1;
			note = 'Watcher polls each public_hash. One of them moved.';
		});
		later(POLL * 1000 + 800, () => {
			pulse[2] += 1;
			frame = `{ op: ${OP.PROFILE_UPDATE}, d: { did: '${people[0].did}' } }`;
			cache.delete(people[0].did);
		});
		resolve(0, POLL * 1000 + 1100);
	};
</script>

<figure
	class="not-prose bg-card text-card-foreground my-6 overflow-hidden rounded-lg border p-3 sm:p-4"
>
	<!-- the two home servers: the only place a profile lives -->
	<div class="grid grid-cols-2 gap-2">
		{#each people as p, i (p.did)}
			<div class="box">
				<span class="tag">syr · {p.host}</span>
				<div class="mt-1 flex min-w-0 items-center gap-2">
					<img src={p.avatar} alt="" class="size-8 shrink-0 object-contain" />
					{#key atHome[i]}
						<b class="pop min-w-0 truncate text-sm">{p.names[atHome[i]]}</b>
					{/key}
				</div>
			</div>
		{/each}
	</div>
	<div class="grid grid-cols-2 gap-2" aria-hidden="true">
		{#each people as p, i (p.did)}
			<div class="wire">
				{#if pulse[i]}{#key pulse[i]}<span class="packet ping"></span>{/key}{/if}
			</div>
		{/each}
	</div>

	<!-- the chat server -->
	<div class="box border-primary">
		<span class="tag">slyng · what it stores</span>
		<div class="mt-1 grid gap-0.5 font-mono text-xs">
			{#each people as p (p.did)}
				<span class="wrap-anywhere"
					>{p.did} <span class="text-muted-foreground">@</span> {p.host}</span
				>
			{/each}
		</div>
		<div class="text-muted-foreground mt-1.5 font-mono text-xs">
			{#if countdown}
				hash poll in <b class="text-tertiary tabular-nums">{countdown}</b>
			{:else}
				hash poll every 30 s ({POLL} s here)
			{/if}
		</div>
	</div>
	<div class="wire" aria-hidden="true">
		{#if pulse[2]}{#key pulse[2]}<span class="packet drop"></span>{/key}{/if}
	</div>

	<!-- what a member sees -->
	<div class="box">
		<span class="tag">your screen</span>
		<div class="mt-1 grid gap-1.5">
			{#each messages as m (m.id)}
				{@const p = people[m.who]}
				{@const name = cache.get(p.did)}
				<div class="flex min-w-0 items-center gap-2 text-sm">
					{#if name && name !== 'loading'}
						<img src={p.avatar} alt="" class="size-6 shrink-0 object-contain" />
						{#key name}<b class="pop shrink-0">{name}</b>{/key}
					{:else}
						<span class="ghost size-6 shrink-0"></span>
						<span class="text-muted-foreground shrink-0 font-mono text-xs">{p.did}</span>
					{/if}
					<span class="min-w-0 truncate">{m.text}</span>
				</div>
			{/each}
		</div>
	</div>

	<div class="mt-2 min-h-12 font-mono text-xs leading-snug" aria-live="polite">
		{#if frame}<div class="text-primary wrap-anywhere">{frame}</div>{/if}
		<div class="text-muted-foreground">{note}</div>
	</div>

	<div class="mt-2 flex flex-wrap items-center gap-2">
		<button
			type="button"
			class="bg-primary text-primary-foreground inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-bold"
			onclick={sendMessage}
		>
			<Send class="size-4" /> send
		</button>
		<button
			type="button"
			class="hover:bg-accent inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-bold disabled:opacity-60"
			disabled={countdown > 0}
			onclick={rename}
		>
			<Pencil class="size-4" /> rename at home
		</button>
	</div>
</figure>

<style>
	.box {
		min-width: 0;
		border: 1px solid var(--border);
		border-radius: calc(var(--radius) - 2px);
		padding: 0.5rem 0.625rem;
	}
	.box.border-primary {
		border-color: var(--primary);
		background: color-mix(in oklab, var(--primary) 7%, transparent);
	}
	.tag {
		display: block;
		font-family: var(--font-mono, ui-monospace, monospace);
		font-size: 0.75rem;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: var(--muted-foreground);
	}
	.wire {
		position: relative;
		height: 1.75rem;
		width: 2px;
		margin: 0 auto;
		background: repeating-linear-gradient(to bottom, var(--border) 0 4px, transparent 4px 8px);
	}
	.packet {
		position: absolute;
		left: 50%;
		width: 0.625rem;
		height: 0.625rem;
		margin-left: -0.3125rem;
		border-radius: 999px;
		background: var(--tertiary);
		opacity: 0;
	}
	/* up to the home server and back */
	.ping {
		animation: ping 900ms ease-in-out;
	}
	/* down the websocket to every client */
	.drop {
		background: var(--primary);
		animation: drop 500ms ease-in;
	}
	.pop {
		display: inline-block;
		animation: pop 350ms cubic-bezier(0.3, 1.6, 0.5, 1);
	}
	.ghost {
		border: 1px dashed var(--tertiary);
		border-radius: 999px;
	}
	@keyframes ping {
		0%,
		100% {
			top: calc(100% - 0.625rem);
			opacity: 1;
		}
		50% {
			top: 0;
			opacity: 1;
		}
	}
	@keyframes drop {
		0% {
			top: 0;
			opacity: 1;
		}
		100% {
			top: calc(100% - 0.625rem);
			opacity: 1;
		}
	}
	@keyframes pop {
		from {
			transform: scale(0.6);
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.packet {
			display: none;
		}
		.pop {
			animation: none;
		}
	}
</style>
