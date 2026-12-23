<script lang="ts">
	import type { IGlossyCards } from './GlossyCards.types';

	let { cards = [], height = 260, width = 300 }: IGlossyCards = $props();

	let container = $state<HTMLDivElement>();

	const handleContainerMouseMove = (e: MouseEvent) => {
		if (!container) return;
		for (const card of container.querySelectorAll<HTMLElement>('.glossy-card')) {
			const rect = card.getBoundingClientRect();
			card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
			card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
		}
	};
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="cards" bind:this={container} onmousemove={handleContainerMouseMove}>
	{#each cards as card, i (i)}
		<div class="glossy-card" style="height: {height}px; width: min({width}px, 100%)">
			<div class="card-border"></div>
			<div class="card-content">
				<card.component {...card.value} />
			</div>
		</div>
	{/each}
</div>

<style>
	.cards {
		display: flex;
		flex-wrap: wrap;
		width: 100%;
		gap: 8px;
		justify-content: center;

		.glossy-card {
			background-color: color-mix(in srgb, var(--foreground) 10%, transparent);
			border-radius: var(--radius);
			position: relative;

			&::before,
			.card-border {
				border-radius: inherit;
				content: '';
				height: 100%;
				position: absolute;
				left: 0px;
				top: 0px;
				opacity: 0;
				transition: opacity 500ms;
				width: 100%;
				z-index: 2;
			}

			&::before {
				background: radial-gradient(
					800px circle at var(--mouse-x) var(--mouse-y),
					rgba(255, 255, 255, 0.06),
					transparent 40%
				);
				z-index: 3;
			}

			.card-border {
				background: radial-gradient(
					400px circle at var(--mouse-x) var(--mouse-y),
					color-mix(in srgb, var(--primary) 60%, transparent),
					transparent 40%
				);
				z-index: 1;
			}

			&:hover::before {
				opacity: 1;
			}
			> .card-content {
				height: calc(100% - 2px);
				width: calc(100% - 2px);
				background-color: var(--card);
				border-radius: inherit;
				margin: 1px;
				position: relative;
				z-index: 4;
				overflow: hidden;
			}
		}
		&:hover > .glossy-card > .card-border {
			opacity: 1;
		}
	}
</style>
