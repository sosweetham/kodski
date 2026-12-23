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

	const handleMouseMove = (e: MouseEvent) => {
		bannerImage?.style.setProperty('--mouse-x', `${e.clientX}px`);
		bannerImage?.style.setProperty('--mouse-y', `${e.clientY}px`);
	};
</script>

{#if banner.length > 0}
	<img
		class="span-image"
		class:active={bannerActive}
		src={banner}
		alt=""
		bind:this={bannerImage}
		loading="lazy"
	/>
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<span
		onmouseenter={() => (bannerActive = true)}
		onmousedown={() => (bannerActive = true)}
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

	/* on the light page the bright stops wash out: deeper ones, same cycle */
	:global(html:not(.dark)) .stylish {
		color: #a82f08;
		background-image: linear-gradient(92deg, #a82f08, #b45309);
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
