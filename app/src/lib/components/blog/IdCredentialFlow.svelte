<!-- posts load on demand: the styles go out inside the page, not as a stylesheet that lands after it -->
<svelte:options css="injected" />

<script lang="ts">
	/**
	 * A toy of the AuvoID + Vira wallet loop: name a credential template, issue it into the wallet,
	 * then sign in by scanning a QR code with the wallet instead of typing a password.
	 * The field labels are the ones on the real template form; the QR code is random squares.
	 */
	import BadgeCheck from '@lucide/svelte/icons/badge-check';
	import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
	import ScanQrCode from '@lucide/svelte/icons/scan-qr-code';

	type Step = 'design' | 'issued' | 'scanning' | 'in';
	let step = $state<Step>('design');
	let name = $state('Student ID');
	let ref = $state('KODSKI-CRED-01');
	let timer: ReturnType<typeof setTimeout> | undefined;

	const title = $derived(name.trim() || 'My New Credential');
	const code = $derived(ref.trim() || 'AUVO-CRED-01');
	/** the pill that is lit: what to do next (all three are done once you are in) */
	const stage = $derived(step === 'design' ? 0 : step === 'in' ? 3 : 2);
	const stages = ['design', 'issue', 'scan to sign in'];

	const issue = () => (step = 'issued');
	const scan = () => {
		step = 'scanning';
		clearTimeout(timer);
		timer = setTimeout(() => (step = 'in'), 1400);
	};
	const restart = () => {
		clearTimeout(timer);
		step = 'design';
	};
	$effect(() => () => clearTimeout(timer));

	// decoration, not data: a 21×21 grid of seeded noise with the three finder squares of a QR code
	const N = 21;
	const cells = (() => {
		let seed = 2024;
		const next = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
		const finder = (x: number, y: number) => {
			for (const [fx, fy] of [
				[0, 0],
				[N - 7, 0],
				[0, N - 7]
			]) {
				const dx = x - fx;
				const dy = y - fy;
				if (dx < -1 || dx > 7 || dy < -1 || dy > 7) continue;
				if (dx < 0 || dx > 6 || dy < 0 || dy > 6) return false;
				const ring = Math.max(Math.abs(dx - 3), Math.abs(dy - 3));
				return ring !== 2;
			}
			return undefined;
		};
		const out: { x: number; y: number }[] = [];
		for (let y = 0; y < N; y++)
			for (let x = 0; x < N; x++) {
				const noise = next() > 0.52;
				if (finder(x, y) ?? noise) out.push({ x, y });
			}
		return out;
	})();
</script>

<figure
	class="not-prose bg-card text-card-foreground my-6 overflow-hidden rounded-lg border p-3 sm:p-4"
>
	<ol class="flex flex-wrap gap-1.5 text-xs font-bold">
		{#each stages as label, i (label)}
			<li
				class="rounded-full border px-2.5 py-1 {i === stage
					? 'bg-primary text-primary-foreground border-transparent'
					: i < stage
						? 'text-foreground'
						: 'text-muted-foreground'}"
			>
				{i + 1}. {label}
			</li>
		{/each}
	</ol>

	<div class="mt-3 grid gap-3 sm:grid-cols-[1fr_12.5rem]">
		<!-- the dashboard, in a browser -->
		<div class="bg-muted/40 flex min-h-64 flex-col rounded-md border">
			<div class="text-muted-foreground flex items-center gap-1.5 border-b px-3 py-1.5 text-xs">
				<i class="dot"></i><i class="dot"></i><i class="dot"></i>
				<span class="ml-1 font-mono"
					>auvoid / {step === 'design' ? 'templates / new' : 'login'}</span
				>
			</div>

			{#if step === 'design'}
				<div class="flex flex-1 flex-col gap-2.5 p-3">
					<label class="block">
						<span class="text-xs">What is the name of your new Credential Template?</span>
						<input
							bind:value={name}
							maxlength="28"
							placeholder="My New Credential"
							class="bg-background/60 focus-visible:ring-ring mt-1 h-10 w-full min-w-0 rounded-md border px-3 text-sm outline-none focus-visible:ring-2"
						/>
					</label>
					<label class="block">
						<span class="text-xs">A short name as a reference</span>
						<input
							bind:value={ref}
							maxlength="16"
							placeholder="AUVO-CRED-01"
							class="bg-background/60 focus-visible:ring-ring mt-1 h-10 w-full min-w-0 rounded-md border px-3 font-mono text-sm uppercase outline-none focus-visible:ring-2"
						/>
					</label>
					<button
						type="button"
						class="bg-primary text-primary-foreground mt-auto h-11 rounded-md px-4 text-sm font-bold"
						onclick={issue}>Issue it</button
					>
				</div>
			{:else}
				<div class="flex flex-1 flex-col items-center justify-center gap-2 p-3 text-center">
					{#if step === 'in'}
						<BadgeCheck class="text-primary size-12" aria-hidden="true" />
						<b class="text-base">Signed in</b>
						<span class="text-muted-foreground text-xs">Passwords typed: 0</span>
						<button
							type="button"
							class="hover:bg-accent mt-1 inline-flex h-10 items-center gap-1.5 rounded-full border px-3 text-xs font-bold"
							onclick={restart}
						>
							<RotateCcw class="size-3.5" aria-hidden="true" /> again
						</button>
					{:else}
						<b class="text-base">Login</b>
						<svg
							viewBox="-2 -2 {N + 4} {N + 4}"
							class="qr size-32 rounded-md"
							class:busy={step === 'scanning'}
							aria-hidden="true"
						>
							<rect x="-2" y="-2" width={N + 4} height={N + 4} class="paper" />
							{#each cells as cell (cell.y * N + cell.x)}
								<rect x={cell.x} y={cell.y} width="1.02" height="1.02" class="ink" />
							{/each}
						</svg>
						<span class="text-muted-foreground text-xs">
							{step === 'scanning' ? 'Logging in…' : 'No password box. Scan it with the wallet.'}
						</span>
					{/if}
				</div>
			{/if}
		</div>

		<!-- the wallet, on a phone -->
		<div class="phone bg-background/50 flex min-h-56 flex-col rounded-2xl border-2 p-2.5">
			<div class="text-muted-foreground text-center text-xs font-bold">Vira wallet</div>
			<div class="mt-2 flex-1">
				{#if step === 'design'}
					<div
						class="text-muted-foreground grid h-full place-items-center rounded-lg border border-dashed p-3 text-center text-xs"
					>
						No credentials yet
					</div>
				{:else}
					<div class="cred pop rounded-lg p-3">
						<span class="block text-xs opacity-80">issued by kodski</span>
						<b class="block text-sm leading-tight wrap-anywhere">{title}</b>
						<span class="mt-2 block font-mono text-xs uppercase wrap-anywhere">{code}</span>
					</div>
					<div class="text-muted-foreground mt-1.5 text-xs">
						{step === 'in' ? 'Shown, not handed over.' : 'It lives here now.'}
					</div>
				{/if}
			</div>
			<button
				type="button"
				class="bg-foreground text-background mt-2 inline-flex h-11 items-center justify-center gap-1.5 rounded-full text-sm font-bold disabled:opacity-40"
				disabled={step !== 'issued'}
				onclick={scan}
			>
				<ScanQrCode class="size-4" aria-hidden="true" />
				{step === 'scanning' ? 'Presenting…' : step === 'in' ? 'Presented' : 'Scan'}
			</button>
		</div>
	</div>

	<figcaption class="text-muted-foreground mt-2 text-xs">
		A toy, not the product: nothing leaves this page and the QR code is random squares.
	</figcaption>
</figure>

<style>
	.dot {
		width: 0.45rem;
		height: 0.45rem;
		border-radius: 999px;
		background: color-mix(in oklab, var(--foreground) 25%, transparent);
	}
	.paper {
		fill: var(--background);
	}
	.ink {
		fill: var(--foreground);
	}
	.qr.busy {
		animation: pulse 700ms ease-in-out infinite alternate;
	}
	.cred {
		color: var(--primary-foreground);
		background: linear-gradient(135deg, var(--primary), var(--tertiary));
	}
	.pop {
		animation: drop 420ms cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	@keyframes drop {
		from {
			opacity: 0;
			transform: translateY(-14px) scale(0.92);
		}
	}
	@keyframes pulse {
		to {
			opacity: 0.45;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.pop,
		.qr.busy {
			animation: none;
		}
	}
</style>
