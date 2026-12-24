<!-- posts load on demand: the styles go out inside the page, not as a stylesheet that lands after it -->
<svelte:options css="injected" />

<script lang="ts">
	/**
	 * Toy copy of what makes a did:syr portable. The name is derived the way syr-crypto-core does it
	 * (0xed 0x01 + 32 key bytes, base58btc with a 'z' in front), and moving house runs the three real
	 * steps: export the bundle, import it on the other host, re-sign the registry pointer.
	 * The 32 bytes here are random, standing in for an Ed25519 public key.
	 */
	import { onDestroy } from 'svelte';
	import { crossfade } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import Dices from '@lucide/svelte/icons/dices';
	import Truck from '@lucide/svelte/icons/truck';

	const ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
	const PREFIX = [0xed, 0x01];
	const hosts = ['alpha.example', 'beta.example'] as const;

	const base58 = (bytes: number[]) => {
		let n = 0n;
		for (const b of bytes) n = (n << 8n) | BigInt(b);
		let out = '';
		while (n > 0n) {
			out = ALPHABET[Number(n % 58n)] + out;
			n /= 58n;
		}
		for (const b of bytes) {
			if (b !== 0) break;
			out = '1' + out;
		}
		return out;
	};

	// a fixed key for the server render, a fresh one whenever you roll
	let key = $state(Array.from({ length: 32 }, (_, i) => (i * 37 + 11) % 256));
	let home = $state(0);
	let pointer = $state(0);
	/** 0 = settled, 1 = exporting, 2 = importing, 3 = re-signing the pointer */
	let step = $state(0);
	let moves = $state(0);

	const id = $derived('z' + base58([...PREFIX, ...key]));
	const short = $derived(`did:syr:${id.slice(0, 4)}…${id.slice(-4)}`);
	const hex = (b: number) => b.toString(16).padStart(2, '0');

	const calm = () =>
		typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
	const [send, receive] = crossfade({ duration: () => (calm() ? 0 : 550), easing: cubicOut });

	let timers: ReturnType<typeof setTimeout>[] = [];
	const later = (ms: number, fn: () => void) => timers.push(setTimeout(fn, calm() ? 0 : ms));
	onDestroy(() => timers.forEach(clearTimeout));

	const roll = () => {
		if (step) return;
		key = Array.from(crypto.getRandomValues(new Uint8Array(32)));
		moves = 0;
	};

	const move = () => {
		if (step) return;
		step = 1;
		later(800, () => {
			step = 2;
			home = 1 - home;
		});
		later(1700, () => {
			step = 3;
			pointer = home;
		});
		later(2600, () => {
			step = 0;
			moves += 1;
		});
	};

	const steps = [
		'export one zip: keys, posts, files',
		'import it on the other host',
		'registry pointer, re-signed with your key'
	];
</script>

<figure
	class="not-prose bg-card text-card-foreground my-6 overflow-hidden rounded-lg border p-3 sm:p-4"
>
	<!-- the name: two prefix bytes + the key, in base58 -->
	<div class="bytes" aria-hidden="true">
		{#each PREFIX as b, i (i)}<span class="byte prefix">{hex(b)}</span>{/each}
		{#each key as b, i (i)}<span class="byte">{hex(b)}</span>{/each}
	</div>
	<div class="text-muted-foreground mt-1.5 font-mono text-xs">
		<span class="text-primary font-bold">ed 01</span> + 32 key bytes → base58 ↓
	</div>
	<div
		class="mt-1 rounded font-mono text-xs leading-snug break-all sm:text-sm"
		class:same={step === 3}
	>
		did:syr:<b class="text-primary">{id.slice(0, 4)}</b>{id.slice(4)}
	</div>

	<!-- two hosts, one of them is home -->
	<div class="mt-3 grid grid-cols-2 gap-2">
		{#each hosts as host, i (host)}
			<div class="host" class:home={home === i}>
				<span class="font-mono text-xs font-bold">{host}</span>
				<div class="slot">
					{#if home === i}
						<div
							class="bundle"
							class:packed={step === 1}
							in:receive={{ key: 'bundle' }}
							out:send={{ key: 'bundle' }}
						>
							<img src="/emojis/vibingkirby.gif" alt="" class="size-8 object-contain" />
							<span class="text-xs leading-tight">
								{step === 1 ? 'ham.syr (zip)' : 'keys · 3 posts · files'}
							</span>
						</div>
					{:else}
						<span class="text-muted-foreground text-xs">{moves ? 'moved out' : 'empty'}</span>
					{/if}
				</div>
			</div>
		{/each}
	</div>

	<!-- the phone book -->
	<div class="row mt-2" class:flash={step === 3}>
		<span class="tag">registry</span>
		<span class="min-w-0 font-mono text-xs wrap-anywhere">
			{short} → <b class="text-tertiary">https://{hosts[pointer]}</b>
		</span>
	</div>
	<div class="row mt-2">
		<span class="tag">a follower</span>
		<span class="min-w-0 font-mono text-xs wrap-anywhere">
			GET <b class="text-tertiary">{hosts[pointer]}</b>/api/public/posts/… → 3 posts
		</span>
	</div>

	<div class="mt-3 grid gap-1 text-xs" role="list">
		{#each steps as label, i (label)}
			<div
				class="flex items-center gap-2"
				class:text-muted-foreground={step !== i + 1}
				role="listitem"
			>
				<span class="dot" class:on={step === i + 1}>{i + 1}</span>
				{label}
			</div>
		{/each}
	</div>

	<div class="mt-3 flex flex-wrap items-center gap-2">
		<button
			type="button"
			class="bg-primary text-primary-foreground inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-bold disabled:opacity-60"
			disabled={step !== 0}
			onclick={move}
		>
			<Truck class="size-4" /> move house
		</button>
		<button
			type="button"
			class="hover:bg-accent inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-bold disabled:opacity-60"
			disabled={step !== 0}
			onclick={roll}
		>
			<Dices class="size-4" /> new key
		</button>
		<span class="text-muted-foreground font-mono text-xs" aria-live="polite">
			{moves ? `moved ${moves}×, same name` : 'random bytes play the key'}
		</span>
	</div>
</figure>

<style>
	.bytes {
		display: grid;
		/* 34 bytes: three rows of 12px hex on a phone, two rows of 17 from 640px */
		grid-template-columns: repeat(12, minmax(0, 1fr));
		gap: 2px;
	}
	@media (min-width: 640px) {
		.bytes {
			grid-template-columns: repeat(17, minmax(0, 1fr));
		}
	}
	.byte {
		display: grid;
		place-items: center;
		height: 1.25rem;
		border-radius: 3px;
		background: color-mix(in oklab, var(--foreground) 8%, transparent);
		font-family: var(--font-mono, ui-monospace, monospace);
		font-size: 0.75rem;
		line-height: 1;
	}
	.byte.prefix {
		background: var(--primary);
		color: var(--primary-foreground);
		font-weight: 700;
	}
	.same {
		animation: same 900ms ease;
	}
	.host {
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
		min-width: 0;
		border: 1px dashed var(--border);
		border-radius: calc(var(--radius) - 2px);
		padding: 0.5rem;
		transition:
			border-color 300ms,
			background-color 300ms;
	}
	.host.home {
		border-style: solid;
		border-color: var(--primary);
		background: color-mix(in oklab, var(--primary) 8%, transparent);
	}
	.slot {
		display: grid;
		place-items: center;
		min-height: 3.5rem;
	}
	/* the bundle leaving and the word under it share one cell, so nothing jumps */
	.slot > :global(*) {
		grid-area: 1 / 1;
	}
	.bundle {
		display: flex;
		align-items: center;
		gap: 0.375rem;
		max-width: 100%;
		border-radius: 999px;
		background: var(--card);
		border: 1px solid var(--border);
		padding: 0.25rem 0.625rem 0.25rem 0.25rem;
		transition: transform 300ms;
	}
	.bundle.packed {
		transform: scale(0.9) rotate(-3deg);
		border-style: dashed;
		border-color: var(--tertiary);
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: 0.5rem;
		border-radius: calc(var(--radius) - 2px);
		border: 1px solid var(--border);
		padding: 0.375rem 0.5rem;
	}
	.row.flash {
		animation: flash 900ms ease;
	}
	.tag {
		flex-shrink: 0;
		font-family: var(--font-mono, ui-monospace, monospace);
		font-size: 0.75rem;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: var(--muted-foreground);
	}
	.dot {
		display: grid;
		place-items: center;
		flex-shrink: 0;
		width: 1.25rem;
		height: 1.25rem;
		border-radius: 999px;
		border: 1px solid var(--border);
		font-family: var(--font-mono, ui-monospace, monospace);
		font-size: 0.75rem;
	}
	.dot.on {
		background: var(--primary);
		border-color: var(--primary);
		color: var(--primary-foreground);
	}
	@keyframes flash {
		30% {
			background: color-mix(in oklab, var(--tertiary) 25%, transparent);
		}
	}
	@keyframes same {
		30% {
			background: color-mix(in oklab, var(--primary) 20%, transparent);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.host,
		.bundle {
			transition: none;
		}
		.row.flash,
		.same {
			animation: none;
		}
	}
</style>
