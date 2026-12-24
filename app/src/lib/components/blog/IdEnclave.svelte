<!-- posts load on demand: the styles go out inside the page, not as a stylesheet that lands after it -->
<svelte:options css="injected" />

<script lang="ts">
	/**
	 * The five commands of tauri-plugin-crypto-hw, with the browser's WebCrypto standing in for the
	 * Secure Enclave / StrongBox: a P-256 key made with `extractable: false`. The sixth button is the
	 * command the plugin does not have. Messages are the ones the Swift side sends back.
	 */
	import Ban from '@lucide/svelte/icons/ban';
	import Cpu from '@lucide/svelte/icons/cpu';
	import KeyRound from '@lucide/svelte/icons/key-round';
	import {
		base58btc,
		clip,
		exportPrivateKey,
		generateKey,
		hex0x,
		publicKeyBytes,
		sign,
		verify
	} from './IdP256';

	const id = 'default';

	let pair = $state<CryptoKeyPair>();
	let payload = $state('hello from the webview');
	let publicKey = $state('');
	let signature = $state<Uint8Array<ArrayBuffer>>();
	let valid = $state<boolean>();
	let refused = $state(0);
	let busy = $state(false);

	type Line = { call: string; out: string; bad?: boolean };
	let lines = $state<Line[]>([]);
	const say = (call: string, out: string, bad = false) => {
		lines = [...lines, { call, out, bad }].slice(-3);
	};

	const quote = (text: string) => `'${text.length > 18 ? text.slice(0, 17) + '…' : text}'`;

	/** one command at a time, like the bridge; a browser without WebCrypto gets a plain message */
	const run = (fn: () => Promise<unknown>) => async () => {
		if (busy) return;
		busy = true;
		try {
			if (!globalThis.crypto?.subtle) throw new Error('this browser has no WebCrypto here');
			await fn();
		} catch (e) {
			say('', e instanceof Error ? e.message : String(e), true);
		}
		busy = false;
	};

	const commands = [
		{
			name: 'generate',
			run: run(async () => {
				if (pair) return say(`generate('${id}')`, '"Key already exists"');
				pair = await generateKey();
				say(`generate('${id}')`, '"Key generated successfully"');
			})
		},
		{
			name: 'exists',
			run: run(async () => say(`exists('${id}')`, String(!!pair)))
		},
		{
			name: 'getPublicKey',
			run: run(async () => {
				if (!pair) return say(`getPublicKey('${id}')`, "Couldn't retrieve public key", true);
				publicKey = hex0x(await publicKeyBytes(pair));
				say(`getPublicKey('${id}')`, `"${clip(publicKey)}"`);
			})
		},
		{
			name: 'signPayload',
			run: run(async () => {
				const call = `signPayload('${id}', ${quote(payload)})`;
				if (!pair) return say(call, "Couldn't create signature for the payload", true);
				signature = await sign(pair, payload);
				valid = undefined;
				say(call, `"${clip(base58btc(signature))}"`);
			})
		},
		{
			name: 'verifySignature',
			run: run(async () => {
				const call = `verifySignature('${id}', ${quote(payload)}, sig)`;
				if (!pair || !signature) return say(call, "Couldn't verify payload", true);
				valid = await verify(pair, payload, signature);
				say(call, String(valid), !valid);
			})
		}
	];

	const steal = run(async () => {
		refused += 1;
		if (!pair) return say('exportPrivateKey()', 'no such command. Also no key.', true);
		try {
			await exportPrivateKey(pair);
		} catch (e) {
			say('exportPrivateKey()', `${(e as Error).name}: ${(e as Error).message}`, true);
		}
	});

	const out = $derived(
		[
			publicKey && { label: 'public key', value: clip(publicKey, 10, 6) },
			signature && { label: 'signature', value: clip(base58btc(signature), 10, 6) },
			valid !== undefined && { label: 'valid', value: String(valid) }
		].filter((x) => !!x)
	);
</script>

<figure
	class="not-prose bg-card text-card-foreground my-6 overflow-hidden rounded-lg border p-3 sm:p-4"
>
	<div class="grid grid-cols-2 gap-2 sm:gap-3">
		<div class="zone bg-muted/40 rounded-md border p-2.5 sm:p-3">
			<div class="text-muted-foreground font-mono text-xs">your app (JS)</div>
			<div class="mt-2 space-y-1.5">
				{#each out as item (item.label)}
					<div class="pop">
						<span class="text-muted-foreground block text-xs">{item.label}</span>
						<span class="block font-mono text-xs break-all">{item.value}</span>
					</div>
				{:else}
					<div class="text-muted-foreground text-xs">nothing yet</div>
				{/each}
			</div>
		</div>
		<div class="zone chip rounded-md border border-dashed p-2.5 sm:p-3">
			<div class="text-muted-foreground flex items-center gap-1 font-mono text-xs">
				<Cpu class="size-3.5" aria-hidden="true" /> the chip
			</div>
			<div class="grid flex-1 place-items-center py-2">
				{#if pair}
					{#key refused}
						<span class="key pop" class:shake={refused > 0}>
							<KeyRound class="size-7" aria-hidden="true" />
							<span class="text-xs font-bold">private key</span>
							<span class="text-muted-foreground text-xs">stays here</span>
						</span>
					{/key}
				{:else}
					<span class="text-muted-foreground text-xs">empty</span>
				{/if}
			</div>
		</div>
	</div>

	<label class="mt-3 block">
		<span class="text-muted-foreground font-mono text-xs">payload</span>
		<input
			bind:value={payload}
			maxlength="60"
			class="bg-muted/60 focus-visible:ring-ring mt-1 h-10 w-full min-w-0 rounded-full border px-4 text-sm outline-none focus-visible:ring-2"
		/>
	</label>

	<div class="mt-3 flex flex-wrap gap-1.5">
		{#each commands as command (command.name)}
			<button
				type="button"
				class="hover:bg-accent h-10 rounded-full border px-3 font-mono text-xs font-bold transition-colors"
				onclick={command.run}>{command.name}</button
			>
		{/each}
		<button
			type="button"
			class="text-destructive hover:bg-destructive/10 inline-flex h-10 items-center gap-1.5 rounded-full border border-dashed px-3 font-mono text-xs font-bold transition-colors"
			onclick={steal}
		>
			<Ban class="size-3.5" aria-hidden="true" /> exportPrivateKey
		</button>
	</div>

	<div
		class="bg-muted/40 mt-3 min-h-28 rounded-md border p-2.5 font-mono text-xs leading-relaxed"
		aria-live="polite"
	>
		{#each lines as line, i (i)}
			{#if line.call}<div class="text-muted-foreground wrap-anywhere">&gt; {line.call}</div>{/if}
			<div class="wrap-anywhere {line.bad ? 'text-destructive' : ''}">{line.out}</div>
		{:else}
			<div class="text-muted-foreground">&gt; hit generate</div>
		{/each}
	</div>

	<figcaption class="text-muted-foreground mt-2 text-xs">
		Your browser's WebCrypto plays the chip here: same curve (P-256), same no-export rule. Sign,
		change the payload, verify again.
	</figcaption>
</figure>

<style>
	.zone {
		display: flex;
		min-height: 9.5rem;
		flex-direction: column;
	}
	.chip {
		border-color: color-mix(in oklab, var(--primary) 60%, transparent);
		background: color-mix(in oklab, var(--primary) 8%, transparent);
	}
	.key {
		display: grid;
		justify-items: center;
		gap: 0.1rem;
		color: var(--primary);
	}
	.pop {
		animation: pop 320ms cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.shake {
		animation: shake 380ms ease-in-out;
	}
	@keyframes pop {
		from {
			opacity: 0;
			transform: scale(0.85);
		}
	}
	@keyframes shake {
		25% {
			transform: translateX(-5px) rotate(-6deg);
		}
		75% {
			transform: translateX(5px) rotate(6deg);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.pop,
		.shake {
			animation: none;
		}
	}
</style>
