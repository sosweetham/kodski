<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import {
		gif,
		species as allSpecies,
		transitionsFor,
		type PetState,
		type Species
	} from './species';
	import { onFrame } from './ticker';

	interface Props extends HTMLAttributes<HTMLDivElement> {
		/** species config, or the name of one in species.ts */
		species: Species | keyof typeof allSpecies;
		/** fixed colour; random (picked after hydration) when left out */
		colour?: string;
		/** where it starts, as a fraction of the play space (0 = left edge) */
		start?: number;
	}

	let {
		species: speciesProp,
		colour: colourProp,
		start = 0,
		class: className = '',
		...rest
	}: Props = $props();

	const s: Species = $derived(
		typeof speciesProp === 'string' ? allSpecies[speciesProp] : speciesProp
	);
	const transitionMap = $derived(transitionsFor(s));
	const stationaryAnimations = $derived(
		(['idle', 'lie', 'swipe'] as PetState[]).filter((a) => s.states.includes(a))
	);
	const randomStationary = () =>
		stationaryAnimations[Math.floor(Math.random() * stationaryAnimations.length)];

	// picked in the browser only, so server and client markup agree
	let randomColour = $state<string>();
	const colour = $derived(colourProp ?? randomColour);

	let playSpace = $state<HTMLDivElement>();
	let activeAnimation = $state<PetState>('walk');
	let flip = $state(false);
	/** x offset of the pet inside the play space, in px */
	let offset = $state(0);

	const doFlip = () => {
		flip = !flip;
	};

	const handleResize = () => {
		if (!playSpace) return;
		const percent = (offset / (playSpace.offsetWidth - 16)) * 100;
		if (!(percent < 0 || percent > 100)) return;
		if (stationaryAnimations.includes(activeAnimation)) return;
		activeAnimation = randomStationary();
		offset = percent < 0 ? 0 : playSpace.offsetWidth - 32;
	};

	function updatePosition() {
		if (!playSpace) return;
		const k = s.speed ?? 1;
		const RUN_SPEED = 0.5 * k;
		const WALK_SPEED = 0.25 * k;
		const WALK_FAST_SPEED = 0.4 * k;
		const percent = (offset / (playSpace.offsetWidth - 16)) * 100;
		if (percent < 0 || percent > 100) {
			doFlip();
		}
		const speed =
			activeAnimation === 'run'
				? RUN_SPEED
				: activeAnimation === 'walk'
					? WALK_SPEED
					: activeAnimation === 'walkFast'
						? WALK_FAST_SPEED
						: 0;
		offset += flip ? -speed : speed;
	}

	function updateState() {
		const CHANGE_DIRECTION_PROBAB = 0.9987;
		// if change direction right now, then flip
		if (Math.random() > CHANGE_DIRECTION_PROBAB) {
			doFlip();
		}
		// too narrow to walk (the phone nav is a 48px square): sit still on top of it
		if ((playSpace?.offsetWidth ?? 0) <= Math.max(33, s.width - 1)) {
			offset = 0;
			if (stationaryAnimations.includes(activeAnimation)) return;
			activeAnimation = randomStationary();
			return;
		}
		const CHANGE_STATE_PROBAB = 0.99875;
		// if change state right now, then perform state transition logic
		if (Math.random() > CHANGE_STATE_PROBAB) {
			const transitionProbabilities = transitionMap.get(activeAnimation);
			if (!transitionProbabilities) {
				throw new Error(
					`transitionProbabilities not found for activeAnimation: ${activeAnimation}`
				);
			}
			const randomVal = Math.random();
			let cumulativeProbab = 0;
			for (const nextState of Object.keys(transitionProbabilities) as PetState[]) {
				cumulativeProbab += transitionProbabilities[nextState];
				if (randomVal < cumulativeProbab) {
					activeAnimation = nextState;
					break;
				}
			}
		}
		updatePosition();
	}

	// tap / click: a swipe and a tiny emoji pop
	const popEmojis = [
		'zerotwolove.png',
		'megublush.png',
		'kawai.png',
		'happypikachu.png',
		'awoo.png'
	];
	let pops = $state<{ id: number; src: string }[]>([]);
	let popId = 0;
	let reduced = false;

	function pat() {
		if (s.states.includes('swipe')) activeAnimation = 'swipe';
		const id = ++popId;
		const src = `/emojis/${popEmojis[Math.floor(Math.random() * popEmojis.length)]}`;
		pops = [...pops.slice(-2), { id, src }];
		setTimeout(() => {
			pops = pops.filter((p) => p.id !== id);
			// nothing else will move it on when motion is reduced
			if (reduced && id === popId) activeAnimation = 'idle';
		}, 1000);
	}

	$effect(() => {
		if (start && playSpace) {
			offset = Math.max(0, start * (playSpace.offsetWidth - 32));
			flip = Math.random() < 0.5;
		}
	});

	$effect(() => {
		randomColour = s.colours[Math.floor(Math.random() * s.colours.length)];
	});

	$effect(() => {
		reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduced) {
			activeAnimation = 'idle';
			return;
		}
		return onFrame(updateState);
	});
</script>

<div {...rest} class="pet {className}" bind:this={playSpace}>
	{#if colour}
		<div class="pet-pos" style:--pet-offset="{offset}px" style:--pet-nudge="{s.nudge ?? 0}px">
			<button type="button" class="pet-btn" aria-label="Pet the {s.name}" onclick={pat}>
				{#key activeAnimation}
					<img
						class="pet-img"
						src={gif(s, colour, activeAnimation)}
						alt={s.name}
						width={s.width}
						class:flip
					/>
				{/key}
			</button>
			{#each pops as p (p.id)}
				<img class="pet-pop" src={p.src} alt="" width="20" height="20" />
			{/each}
		</div>
	{/if}
</div>
<svelte:window onresize={handleResize} />

<style>
	.pet-pos {
		transform: translate(var(--pet-offset, 0), var(--pet-nudge, 0));
		width: max-content;
		position: relative;
	}
	/* hit area a bit bigger than the sprite, without covering the nav below */
	.pet-btn {
		display: block;
		padding: 8px 6px 0;
		margin: -8px -6px 0;
		border-radius: 8px;
		cursor: pointer;
	}
	.pet-btn:focus-visible {
		outline: 2px solid var(--ring);
	}
	.pet-pop {
		position: absolute;
		/* beside the head: there is no room above it, the nav sits near the top of the screen */
		left: 80%;
		bottom: 0;
		pointer-events: none;
		animation: pet-pop 1s ease-out forwards;
	}
	@keyframes pet-pop {
		from {
			opacity: 0;
			transform: translate(0, 6px) scale(0.6);
		}
		25% {
			opacity: 1;
			transform: translate(0, -2px) scale(1.1);
		}
		to {
			opacity: 0;
			transform: translate(4px, -6px) scale(1);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.pet-pop {
			animation-name: pet-pop-fade;
			transform: none;
		}
		@keyframes pet-pop-fade {
			from,
			to {
				opacity: 0;
			}
			25%,
			60% {
				opacity: 1;
			}
		}
	}
	.pet-img {
		display: block;
		max-width: none;
	}
	.flip {
		transform: scaleX(-1);
	}
</style>
