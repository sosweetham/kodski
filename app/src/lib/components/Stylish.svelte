<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	let {
		banner = '',
		class: className = '',
		children,
		...rest
	}: HTMLAttributes<HTMLSpanElement> & { banner?: string; children?: Snippet } = $props();

	let bannerImage = $state<HTMLImageElement>();
	let bannerActive = $state(false);
	/** the meme costs nothing until a pointer or a finger first reaches the word: only then is it fetched */
	let seen = $state(false);

	/**
	 * A finger has no hover: a tap shows the meme smaller, whole and just above the finger, and it leaves by
	 * itself (it used to stay pinned over the text until the next tap).
	 */
	let touch = $state(false);
	let lastPointer = '';
	let timer: ReturnType<typeof setTimeout> | undefined;

	let x = 0;
	let y = 0;
	const place = () => {
		if (!bannerImage) return;
		let cx = x;
		let cy = y;
		if (touch) {
			const w = bannerImage.offsetWidth;
			const h = bannerImage.offsetHeight;
			cx = Math.min(Math.max(x, 8 + w / 2), window.innerWidth - 8 - w / 2);
			cy = Math.max(y - h / 2 - 28, 8 + h / 2);
		}
		bannerImage.style.setProperty('--mouse-x', `${cx}px`);
		bannerImage.style.setProperty('--mouse-y', `${cy}px`);
	};
	const handleMouseMove = (e: MouseEvent) => {
		if (touch && bannerActive) return;
		x = e.clientX;
		y = e.clientY;
		place();
	};
	const show = () => {
		seen = true;
		bannerActive = true;
	};
	const hover = (e: PointerEvent) => {
		if (e.pointerType === 'touch') return;
		touch = false;
		show();
	};
	const tap = (e: MouseEvent) => {
		if (lastPointer !== 'touch') return;
		touch = true;
		x = e.clientX;
		y = e.clientY;
		show();
		clearTimeout(timer);
		timer = setTimeout(() => (bannerActive = false), 2200);
	};
	// the image mounts on the first hover, after the pointer was already tracked
	$effect(() => {
		void touch;
		place();
	});
	$effect(() => () => clearTimeout(timer));
</script>

{#if banner.length > 0}
	{#if seen}
		<img
			class="span-image"
			class:active={bannerActive}
			class:touch
			src={banner}
			alt=""
			bind:this={bannerImage}
			onload={place}
		/>
	{/if}
	<!-- the meme is decoration: nothing here for a keyboard -->
	<!-- svelte-ignore a11y_no_static_element_interactions, a11y_click_events_have_key_events -->
	<span
		onpointerenter={hover}
		onpointerdown={(e) => {
			lastPointer = e.pointerType;
			hover(e);
		}}
		onpointerleave={(e) => e.pointerType !== 'touch' && (bannerActive = false)}
		onclick={tap}
		{...rest}
		class="custom-span stylish relative {className}"
	>
		{@render children?.()}
	</span>
{:else}
	<span {...rest} class="custom-span stylish relative {className}">
		{@render children?.()}
	</span>
{/if}
<svelte:window onmousemove={banner ? handleMouseMove : undefined} />

<style>
	.span-image {
		position: fixed;
		top: var(--mouse-y);
		left: var(--mouse-x);
		transform: translate(-50%, -50%);
		z-index: -1;
		height: 250px;
		opacity: 0%;
		transition: opacity 0.15s ease-in-out;
		border-radius: 10px;
		pointer-events: none;
		&.active {
			display: block;
			opacity: 100%;
		}
		&.touch {
			height: min(160px, 42vw);
			max-width: calc(100vw - 16px);
			object-fit: contain;
		}
	}
	.stylish {
		color: #f35626;
		background-image: linear-gradient(92deg, #f35626, #feab3a);
		-webkit-background-clip: text;
		background-clip: text;
		-webkit-text-fill-color: transparent;
		animation: hue 15s infinite linear;
	}

	/* on the light page the bright stops wash out: deeper ones, same cycle. These two keep small text at 4.5:1 or
	   better against the page all the way round the hue lap, in every theme (the lightest point of the lap decides) */
	:global(html:not(.dark)) .stylish {
		color: #7f2305;
		background-image: linear-gradient(92deg, #7f2305, #853d06);
	}

	@keyframes hue {
		from {
			filter: hue-rotate(0deg);
		}
		to {
			filter: hue-rotate(-360deg);
		}
	}
</style>
