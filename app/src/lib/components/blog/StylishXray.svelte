<!-- posts load on demand: the styles go out inside the page, not as a stylesheet that lands after it -->
<svelte:options css="injected" />

<script lang="ts">
	/**
	 * A self-contained copy of the Stylish trick (gradient-clipped text + a meme that follows the pointer),
	 * plus an x-ray mode that pulls the layers apart.
	 */
	import Layers from '@lucide/svelte/icons/layers';

	const memes = ['/images/dev.gif', '/images/auto.gif', '/images/arduino.gif'];

	let text = $state('Hover me!');
	let meme = $state(memes[0]);
	let active = $state(false);
	let xray = $state(false);
	let auto = $state(true);
	let hue = $state(0);
	let x = $state(0);
	let y = $state(0);
	let stage = $state<HTMLElement>();

	const track = (e: PointerEvent) => {
		if (!stage) return;
		const r = stage.getBoundingClientRect();
		x = e.clientX - r.left;
		y = e.clientY - r.top;
	};

	const filter = $derived(auto ? undefined : `hue-rotate(${-hue}deg)`);
</script>

<figure class="not-prose bg-card text-card-foreground my-6 overflow-hidden rounded-lg border p-3 sm:p-4">
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		bind:this={stage}
		class="stage bg-muted/40 relative h-60 touch-pan-y overflow-hidden rounded-md border select-none sm:h-72"
		onpointermove={track}
		onpointerdown={track}
	>
		<div class="layers absolute inset-0" class:xray>
			<!-- layer 1: the meme, behind everything -->
			<div class="plane meme-plane">
				<img
					src={meme}
					alt=""
					class="meme"
					class:on={active || xray}
					style:left={xray ? '50%' : `${x}px`}
					style:top={xray ? '50%' : `${y}px`}
				/>
				<span class="tag">z-index: -1</span>
			</div>
			<!-- layer 2: the gradient, only visible as a plane in x-ray -->
			<div class="plane grad-plane">
				<div class="grad" class:auto style:filter></div>
				<span class="tag">gradient + hue-rotate</span>
			</div>
			<!-- layer 3: the text the gradient is clipped to -->
			<div class="plane text-plane">
				<!-- svelte-ignore a11y_no_static_element_interactions -->
				<span
					class="stylish gotham-ultra px-2 text-center text-5xl leading-none break-words sm:text-6xl"
					class:auto
					style:filter
					onmouseenter={() => (active = true)}
					onmousedown={() => (active = true)}
					onmouseleave={() => (active = false)}>{text || ' '}</span
				>
				<span class="tag">background-clip: text</span>
			</div>
		</div>
	</div>

	<div class="mt-3 flex flex-wrap items-center gap-2">
		<input
			bind:value={text}
			maxlength="24"
			aria-label="text"
			class="bg-muted/60 focus-visible:ring-ring h-10 min-w-0 flex-1 basis-40 rounded-full border px-4 text-sm outline-none focus-visible:ring-2"
		/>
		<button
			type="button"
			class="inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-bold transition-colors {xray
				? 'bg-primary text-primary-foreground border-transparent'
				: 'hover:bg-accent'}"
			aria-pressed={xray}
			onclick={() => (xray = !xray)}
		>
			<Layers class="size-4" /> x-ray
		</button>
	</div>
	<div class="mt-2 flex flex-wrap items-center gap-2">
		<div class="flex gap-1" role="group" aria-label="meme">
			{#each memes as m (m)}
				<button
					type="button"
					class="size-10 overflow-hidden rounded-md border-2 transition-colors {meme === m
						? 'border-primary'
						: 'border-transparent opacity-70 hover:opacity-100'}"
					onclick={() => (meme = m)}
					aria-label="meme {m.split('/').at(-1)}"
				>
					<img src={m} alt="" class="size-full object-cover" loading="lazy" />
				</button>
			{/each}
		</div>
		<label class="text-muted-foreground flex min-w-0 flex-1 basis-44 items-center gap-2 font-mono text-xs">
			<button
				type="button"
				class="h-10 shrink-0 rounded-full border px-3 transition-colors {auto
					? 'bg-tertiary text-background border-transparent'
					: 'hover:bg-accent'}"
				onclick={() => (auto = !auto)}
				aria-pressed={auto}>{auto ? 'auto' : 'manual'}</button
			>
			<input
				type="range"
				min="0"
				max="360"
				bind:value={hue}
				oninput={() => (auto = false)}
				class="accent-primary h-10 min-w-0 flex-1"
				aria-label="hue rotation"
			/>
			<span class="w-9 text-right tabular-nums">{auto ? '15s' : `${hue}°`}</span>
		</label>
	</div>
</figure>

<style>
	.layers {
		transform-style: preserve-3d;
		transition: transform 700ms cubic-bezier(0.2, 0.8, 0.2, 1);
		&.xray {
			transform: rotateX(58deg) rotateZ(-28deg) scale(0.62);
		}
	}
	.stage {
		perspective: 900px;
	}
	.plane {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		border-radius: calc(var(--radius) - 2px);
		transition:
			transform 700ms cubic-bezier(0.2, 0.8, 0.2, 1),
			border-color 300ms,
			background-color 300ms;
		border: 1px dashed transparent;
	}
	.xray .plane {
		border-color: color-mix(in srgb, var(--foreground) 35%, transparent);
		background: color-mix(in srgb, var(--card) 30%, transparent);
	}
	.xray .meme-plane {
		transform: translateZ(-70px);
	}
	.xray .text-plane {
		transform: translateZ(70px);
	}
	.tag {
		position: absolute;
		left: 0.5rem;
		top: 0.4rem;
		font-family: ui-monospace, monospace;
		font-size: 15px;
		font-weight: 700;
		color: var(--foreground);
		opacity: 0;
		transition: opacity 300ms;
	}
	.xray .tag {
		opacity: 1;
	}
	.meme {
		position: absolute;
		height: 150px;
		max-width: none;
		transform: translate(-50%, -50%);
		border-radius: 10px;
		opacity: 0;
		pointer-events: none;
		transition: opacity 150ms ease-in-out;
		&.on {
			opacity: 1;
		}
	}
	.grad {
		position: absolute;
		inset: 18%;
		border-radius: 8px;
		background-image: linear-gradient(92deg, #f35626, #feab3a);
		opacity: 0;
		transition: opacity 300ms;
	}
	.xray .grad {
		opacity: 0.9;
	}
	.stylish {
		position: relative;
		color: #f35626;
		background-image: linear-gradient(92deg, #f35626, #feab3a);
		-webkit-background-clip: text;
		background-clip: text;
		-webkit-text-fill-color: transparent;
		max-width: 100%;
	}
	.auto {
		animation: hue 15s infinite linear;
	}
	@keyframes hue {
		from {
			filter: hue-rotate(0deg);
		}
		to {
			filter: hue-rotate(-360deg);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.auto {
			animation: none;
		}
		.layers,
		.plane {
			transition: none;
		}
	}
</style>
