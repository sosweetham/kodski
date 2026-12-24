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

	let x = 0;
	let y = 0;
	const place = () => {
		bannerImage?.style.setProperty('--mouse-x', `${x}px`);
		bannerImage?.style.setProperty('--mouse-y', `${y}px`);
	};
	const handleMouseMove = (e: MouseEvent) => {
		x = e.clientX;
		y = e.clientY;
		place();
	};
	const show = () => {
		seen = true;
		bannerActive = true;
	};
	// the image mounts on the first hover, after the pointer was already tracked
	$effect(place);
</script>

{#if banner.length > 0}
	{#if seen}
		<img class="span-image" class:active={bannerActive} src={banner} alt="" bind:this={bannerImage} />
	{/if}
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<span
		onmouseenter={show}
		onmousedown={show}
		onmouseleave={() => (bannerActive = false)}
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
