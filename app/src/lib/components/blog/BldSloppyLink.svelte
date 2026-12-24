<!-- posts load on demand: the styles go out inside the page, not as a stylesheet that lands after it -->
<svelte:options css="injected" />

<script lang="ts">
	/**
	 * How Sloppy's headset finds its desk: an iroh endpoint at each end, whose address is a public key.
	 * The first time, the desk shows a six-digit code; after that the headset is known by its key.
	 * A drawing of the steps, not a connection: nothing here talks to anything.
	 */
	import Glasses from '@lucide/svelte/icons/glasses';
	import Monitor from '@lucide/svelte/icons/monitor';

	type Step = 'apart' | 'code' | 'paired';
	let step = $state<Step>('apart');
	let code = $state('');

	const next = () => {
		if (step === 'apart') {
			code = String(Math.floor(Math.random() * 1_000_000)).padStart(6, '0');
			step = 'code';
		} else if (step === 'code') step = 'paired';
		else step = 'apart';
	};
	const says: Record<Step, string> = {
		apart: 'Two keys on the same Wi‑Fi. No account, no server in between.',
		code: 'First time only: the desk shows a code, the headset types it.',
		paired: 'From now on the desk knows that key. The headset can read, never write.'
	};
	const button: Record<Step, string> = {
		apart: 'Pair the headset',
		code: 'Type the code',
		paired: 'Start over'
	};
</script>

<figure
	class="not-prose bg-card text-card-foreground my-6 overflow-hidden rounded-lg border p-3 sm:p-4"
>
	<div class="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4">
		<div class="end bg-muted/40 rounded-md border p-3 text-center">
			<Monitor class="mx-auto size-6" aria-hidden="true" />
			<div class="mt-1 text-sm font-bold">Desk</div>
			<div class="text-muted-foreground text-xs">Tauri, Rust</div>
			<div class="code mt-2 font-mono text-sm font-bold tabular-nums" aria-live="polite">
				{step === 'code' ? code : step === 'paired' ? 'knows the key' : '\u00a0'}
			</div>
		</div>

		<div class="wire flex flex-col items-center gap-1 text-center" class:on={step === 'paired'}>
			<span class="font-mono text-xs font-bold">iroh</span>
			<span class="rule" aria-hidden="true"></span>
			<span class="text-muted-foreground font-mono text-xs">QUIC</span>
		</div>

		<div class="end bg-muted/40 rounded-md border p-3 text-center">
			<Glasses class="mx-auto size-6" aria-hidden="true" />
			<div class="mt-1 text-sm font-bold">Headset</div>
			<div class="text-muted-foreground text-xs">Godot, Rust</div>
			<div class="code mt-2 font-mono text-sm font-bold">
				{step === 'paired' ? 'read only' : '\u00a0'}
			</div>
		</div>
	</div>

	<div class="mt-3 flex flex-wrap items-center gap-3">
		<button
			type="button"
			class="bg-foreground text-background inline-flex h-10 items-center rounded-full px-4 text-sm font-bold"
			onclick={next}>{button[step]}</button
		>
		<span class="w-full text-sm sm:w-auto sm:min-w-0 sm:flex-1" aria-live="polite">{says[step]}</span>
	</div>

	<figcaption class="text-muted-foreground mt-2 text-xs">
		A drawing of the steps. An address here is a public key, so there is no IP to type and nothing to
		forward.
	</figcaption>
</figure>

<style>
	.end {
		min-width: 0;
	}
	.code {
		min-height: 1.25rem;
		color: var(--link);
	}
	.wire {
		min-width: 3.5rem;
	}
	.rule {
		width: 100%;
		border-top: 2px dashed color-mix(in oklab, var(--muted-foreground) 60%, transparent);
		transition: border-color 200ms;
	}
	.wire.on .rule {
		border-top-style: solid;
		border-top-color: var(--link);
	}
	@media (prefers-reduced-motion: reduce) {
		.rule {
			transition: none;
		}
	}
</style>
