<!-- posts load on demand: the styles go out inside the page, not as a stylesheet that lands after it -->
<svelte:options css="injected" />

<script lang="ts">
	/**
	 * The eID wallet's "sign your vote" step, before and after MetaState pull request 295.
	 * Before: the signature is the string 'simulated_signature_' + Date.now(), as the page had it.
	 * After: a P-256 signature over the same payload (WebCrypto stands in for the phone's chip).
	 * The two-second wait is in both, as it was in the real page.
	 */
	import LoaderCircle from '@lucide/svelte/icons/loader-circle';
	import { base58btc, generateKey, sign } from './IdP256';

	const options = ['Yes', 'No', 'Only on Fridays'];

	let after = $state(false);
	let option = $state(0);
	let signing = $state(false);
	let sent = $state<{ sessionId: string; publicKey: string; message: string; signature: string }>();
	let wasAfter = $state(false);
	let pair: CryptoKeyPair | undefined;
	let ename = '';
	let run = 0;

	/** randomUUID needs a secure context: fall back to something that only looks the part */
	const uuid = () =>
		globalThis.crypto?.randomUUID?.() ??
		'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () =>
			Math.floor(Math.random() * 16).toString(16)
		);

	const reset = () => {
		run += 1;
		signing = false;
		sent = undefined;
	};

	async function handleSign() {
		if (signing) return;
		const mine = ++run;
		signing = true;
		sent = undefined;
		ename ||= `@${uuid()}`;
		const real = after;

		const messageToSign = JSON.stringify({
			pollId: 'pizza',
			voteData: { optionId: option },
			userId: ename,
			timestamp: Date.now()
		});
		// "Simulate signing delay": 2000 ms in the real page too
		await new Promise((resolve) => setTimeout(resolve, 2000));
		if (mine !== run) return;

		const signedPayload = { sessionId: uuid(), publicKey: ename, message: messageToSign };
		let signature = 'simulated_signature_' + Date.now();
		if (real && globalThis.crypto?.subtle) {
			pair ??= await generateKey();
			signature = base58btc(await sign(pair, JSON.stringify(signedPayload)));
		}
		if (mine !== run) return;
		sent = { ...signedPayload, signature };
		wasAfter = real;
		signing = false;
	}

	const short = (text: string, n = 22) => (text.length > n ? text.slice(0, n) + '…' : text);
</script>

<figure
	class="not-prose bg-card text-card-foreground my-6 overflow-hidden rounded-lg border p-3 sm:p-4"
>
	<div class="flex gap-1" role="group" aria-label="which version of the sign page">
		{#each [false, true] as value (value)}
			<button
				type="button"
				class="h-10 flex-1 rounded-full border px-3 text-sm font-bold transition-colors {after ===
				value
					? 'bg-primary text-primary-foreground border-transparent'
					: 'hover:bg-accent'}"
				aria-pressed={after === value}
				onclick={() => {
					after = value;
					reset();
				}}>{value ? 'after #295' : 'before #295'}</button
			>
		{/each}
	</div>

	<div class="mt-3 grid gap-3 sm:grid-cols-2">
		<div class="bg-muted/40 flex flex-col gap-2 rounded-md border p-3">
			<span class="text-muted-foreground font-mono text-xs">eID wallet · sign your vote</span>
			<span class="text-base font-bold">Pineapple on pizza?</span>
			<div class="flex flex-wrap gap-1.5" role="group" aria-label="your vote">
				{#each options as label, i (label)}
					<button
						type="button"
						class="h-10 rounded-full border px-3 text-sm transition-colors {option === i
							? 'bg-tertiary text-background border-transparent font-bold'
							: 'hover:bg-accent'}"
						aria-pressed={option === i}
						onclick={() => {
							option = i;
							reset();
						}}>{label}</button
					>
				{/each}
			</div>
			<button
				type="button"
				class="bg-foreground text-background mt-auto inline-flex h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-bold disabled:opacity-70"
				disabled={signing}
				onclick={handleSign}
			>
				{#if signing}
					<LoaderCircle class="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
					pretending to think…
				{:else}
					Sign
				{/if}
			</button>
		</div>

		<div
			class="bg-muted/40 min-h-44 rounded-md border p-3 font-mono text-xs leading-relaxed"
			aria-live="polite"
		>
			<span class="text-muted-foreground block text-xs">POST redirect_uri</span>
			{#if sent}
				<div class="mt-1">sessionId: "{short(sent.sessionId, 13)}"</div>
				<div>publicKey: "{short(sent.publicKey, 14)}"</div>
				<div class="wrap-anywhere">message: "{short(sent.message, 30)}"</div>
				<div class="wrap-anywhere">
					signature:
					<b class="sig rounded px-1 py-0.5" class:real={wasAfter}>"{short(sent.signature, 40)}"</b>
				</div>
				<div class="text-muted-foreground mt-2 font-sans">
					{wasAfter
						? 'A real signature. Only that key could have made it.'
						: 'That is the word "simulated" and the time. Anyone can type that.'}
				</div>
			{:else}
				<div class="text-muted-foreground mt-1">
					{signing ? 'waiting 2000 ms, like the real page…' : 'nothing sent yet'}
				</div>
			{/if}
		</div>
	</div>

	<figcaption class="text-muted-foreground mt-2 text-xs">
		A toy copy of the sign page. Your browser's WebCrypto plays the phone's chip in the "after"
		half.
	</figcaption>
</figure>

<style>
	.sig {
		color: var(--destructive);
		background: color-mix(in oklab, var(--destructive) 12%, transparent);
	}
	.sig.real {
		color: var(--primary);
		background: color-mix(in oklab, var(--primary) 14%, transparent);
	}
</style>
