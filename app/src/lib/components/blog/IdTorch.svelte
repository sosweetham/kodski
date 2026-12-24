<!-- posts load on demand: the styles go out inside the page, not as a stylesheet that lands after it -->
<svelte:options css="injected" />

<script lang="ts">
	/**
	 * tauri-plugin-torch v0.1.0 in a box: the two commands with the return values the JS wrapper
	 * really gave (`r.value ? r.value : null`, so "off" comes back as null), and every line of its
	 * source as a square. The lit squares are the lines that touch the LED.
	 */
	import Flashlight from '@lucide/svelte/icons/flashlight';
	import FlashlightOff from '@lucide/svelte/icons/flashlight-off';

	/** line counts at the v0.1.0 tag, blank lines included; `led` = the lines that switch the light */
	const files = [
		{ lang: 'Swift', lines: 52, led: [30, 33], tone: 'var(--primary)' },
		{ lang: 'Kotlin', lines: 67, led: [50], tone: 'var(--tertiary)' },
		{ lang: 'TypeScript', lines: 15, led: [], tone: 'var(--secondary)' },
		{ lang: 'Rust', lines: 167, led: [], tone: 'var(--muted-foreground)' }
	];
	const total = files.reduce((sum, f) => sum + f.lines, 0);
	const squares = files.flatMap((f) =>
		Array.from({ length: f.lines }, (_, i) => ({ tone: f.tone, led: f.led.includes(i + 1) }))
	);

	// the plugin's own memory of the light: `check` reads this, never the hardware
	let isOn = $state(false);
	let last = $state<{ call: string; out: string }>();

	/** guest-js/index.ts, v0.1.0 */
	const wrap = (r: { value?: boolean }) => (r.value ? r.value : null);

	const toggle = (value: boolean) => {
		isOn = value;
		last = { call: `toggle(${value})`, out: String(wrap({ value })) };
	};
	const check = () => {
		last = { call: 'check()', out: String(wrap({ value: isOn })) };
	};
</script>

<figure
	class="not-prose bg-card text-card-foreground my-6 overflow-hidden rounded-lg border p-3 sm:p-4"
>
	<div
		class="stage relative grid h-52 place-items-center overflow-hidden rounded-md"
		class:on={isOn}
	>
		<div class="beam" aria-hidden="true"></div>
		<img src="/emojis/kannaspook.png" alt="" class="lurker" loading="lazy" />
		<button
			type="button"
			class="knob"
			aria-pressed={isOn}
			aria-label={isOn ? 'turn the torch off' : 'turn the torch on'}
			onclick={() => toggle(!isOn)}
		>
			{#if isOn}
				<Flashlight class="size-7" aria-hidden="true" />
			{:else}
				<FlashlightOff class="size-7" aria-hidden="true" />
			{/if}
		</button>
	</div>

	<div class="mt-3 flex flex-wrap items-center gap-1.5">
		<button type="button" class="cmd" onclick={() => toggle(true)}>toggle(true)</button>
		<button type="button" class="cmd" onclick={() => toggle(false)}>toggle(false)</button>
		<button type="button" class="cmd" onclick={check}>check()</button>
		<span class="ml-auto font-mono text-xs" aria-live="polite">
			{#if last}
				<span class="text-muted-foreground">{last.call} →</span>
				<b class={last.out === 'null' ? 'text-destructive' : ''}>{last.out}</b>
			{:else}
				<span class="text-muted-foreground">tap the torch</span>
			{/if}
		</span>
	</div>

	<div
		class="lines mt-4"
		class:on={isOn}
		role="img"
		aria-label="{total} lines of source, one square each"
	>
		{#each squares as square, i (i)}
			<span class:led={square.led} style:--tone={square.tone}></span>
		{/each}
	</div>
	<div class="text-muted-foreground mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs">
		{#each files as file (file.lang)}
			<span class="inline-flex items-center gap-1">
				<i class="key" style:--tone={file.tone}></i>{file.lang}
				<b class="text-foreground tabular-nums">{file.lines}</b>
			</span>
		{/each}
		<span class="inline-flex items-center gap-1"><i class="key led"></i>touches the LED</span>
	</div>
</figure>

<style>
	.stage {
		/* a night scene in either mode: the dark end of the theme is the sky, the light end is the lamp */
		--night: var(--foreground);
		--day: var(--background);
		--glow: color-mix(in oklab, var(--primary) 45%, var(--day));
		background: var(--night);
	}
	:global(.dark) .stage {
		--night: color-mix(in oklab, var(--background) 60%, var(--card));
		--day: var(--foreground);
	}
	.beam {
		position: absolute;
		inset: 0;
		background: radial-gradient(circle at 50% 78%, var(--glow) 0%, transparent 62%);
		opacity: 0;
		transition: opacity 250ms ease;
	}
	.on .beam {
		opacity: 0.85;
	}
	.lurker {
		position: absolute;
		top: 0.75rem;
		height: 4.5rem;
		width: auto;
		opacity: 0;
		transform: translateY(6px) scale(0.92);
		transition:
			opacity 250ms ease,
			transform 250ms ease;
	}
	.on .lurker {
		opacity: 1;
		transform: none;
	}
	.knob {
		position: absolute;
		bottom: 1rem;
		display: grid;
		place-items: center;
		width: 4rem;
		height: 4rem;
		border-radius: 999px;
		border: 2px solid color-mix(in oklab, var(--day) 35%, transparent);
		color: var(--day);
		background: color-mix(in oklab, var(--day) 10%, transparent);
		transition:
			background-color 200ms ease,
			color 200ms ease,
			box-shadow 200ms ease;
	}
	.on .knob {
		color: var(--night);
		background: var(--day);
		border-color: var(--day);
		box-shadow: 0 0 40px 6px var(--glow);
	}
	.knob:focus-visible {
		outline: 2px solid var(--ring);
		outline-offset: 3px;
	}
	.cmd {
		height: 2.5rem;
		border-radius: 999px;
		border: 1px solid var(--border);
		padding: 0 0.75rem;
		font-family: ui-monospace, monospace;
		font-size: 0.75rem;
		font-weight: 700;
		transition: background-color 150ms ease;
	}
	.cmd:hover {
		background: var(--accent);
	}
	.lines {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(7px, 1fr));
		gap: 2px;
	}
	.lines span,
	.key {
		aspect-ratio: 1;
		border-radius: 2px;
		background: color-mix(in oklab, var(--tone) 55%, transparent);
	}
	.key {
		display: inline-block;
		width: 0.6rem;
	}
	.lines .led,
	.key.led {
		background: transparent;
		box-shadow: inset 0 0 0 1.5px var(--foreground);
		transition:
			background-color 250ms ease,
			box-shadow 250ms ease;
	}
	.lines.on .led {
		background: var(--primary);
		box-shadow:
			0 0 0 1.5px var(--foreground),
			0 0 10px 4px var(--primary);
	}
	@media (min-width: 640px) {
		.lines {
			grid-template-columns: repeat(auto-fill, minmax(11px, 1fr));
			gap: 3px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.beam,
		.lurker,
		.knob,
		.lines .led {
			transition: none;
		}
		.lurker {
			transform: none;
		}
	}
</style>
