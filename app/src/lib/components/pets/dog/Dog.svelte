<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';

	let { class: className = '', ...rest }: HTMLAttributes<HTMLDivElement> = $props();

	type ActiveAnimation = 'idle' | 'lie' | 'run' | 'swipe' | 'walk' | 'walkFast';
	type TransitionProbability = Record<ActiveAnimation, number>;

	const doges = ['akita', 'black', 'brown', 'red', 'white'];
	// take random doge
	const doge = doges[Math.floor(Math.random() * doges.length)];

	// get anim urls
	const animationMap = new Map<ActiveAnimation, string>([
		['idle', `/images/pets/dog/${doge}_idle_8fps.gif`],
		['lie', `/images/pets/dog/${doge}_lie_8fps.gif`],
		['run', `/images/pets/dog/${doge}_run_8fps.gif`],
		['swipe', `/images/pets/dog/${doge}_swipe_8fps.gif`],
		['walk', `/images/pets/dog/${doge}_walk_8fps.gif`],
		['walkFast', `/images/pets/dog/${doge}_walk_fast_8fps.gif`]
	]);

	const transitionMap = new Map<ActiveAnimation, TransitionProbability>([
		['idle', { idle: 0.2, lie: 0.3, swipe: 0.3, walk: 0.1, walkFast: 0.05, run: 0.05 }],
		['lie', { idle: 0.2, lie: 0.3, swipe: 0.02, walk: 0.1, walkFast: 0.05, run: 0.05 }],
		['swipe', { idle: 0.2, lie: 0.15, swipe: 0.3, walk: 0.2, walkFast: 0.1, run: 0.05 }],
		['walk', { idle: 0.3, lie: 0.1, swipe: 0.1, walk: 0.3, walkFast: 0.15, run: 0.05 }],
		['walkFast', { idle: 0.075, lie: 0.015, swipe: 0.01, walk: 0.2, walkFast: 0.5, run: 0.2 }],
		['run', { idle: 0.05, lie: 0.02, swipe: 0.03, walk: 0.05, walkFast: 0.25, run: 0.5 }]
	]);

	const stationaryAnimations: ActiveAnimation[] = ['idle', 'lie', 'swipe'];
	const randomStationary = () =>
		stationaryAnimations[Math.floor(Math.random() * stationaryAnimations.length)];

	let playSpace = $state<HTMLDivElement>();
	let activeAnimation = $state<ActiveAnimation>('walk');
	let flip = $state(false);
	/** x offset of the doge inside the play space, in px */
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
		const RUN_SPEED = 0.5;
		const WALK_SPEED = 0.25;
		const WALK_FAST_SPEED = 0.4;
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
		if ((playSpace?.offsetWidth ?? 0) <= 33) {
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
				throw new Error(`transitionProbabilities not found for activeAnimation: ${activeAnimation}`);
			}
			const randomVal = Math.random();
			let cumulativeProbab = 0;
			for (const nextState of Object.keys(transitionProbabilities) as ActiveAnimation[]) {
				cumulativeProbab += transitionProbabilities[nextState];
				if (randomVal < cumulativeProbab) {
					activeAnimation = nextState;
					break;
				}
			}
		}
		updatePosition();
	}

	$effect(() => {
		let frame = requestAnimationFrame(function animate() {
			frame = requestAnimationFrame(animate);
			updateState();
		});
		return () => cancelAnimationFrame(frame);
	});
</script>

<div {...rest} class="pet-doge {className}" bind:this={playSpace}>
	<div class="pet-pos" style:--doge-offset="{offset}px">
		{#key activeAnimation}
			<img class="doge" src={animationMap.get(activeAnimation)} alt="doge" width="34" class:flip />
		{/key}
	</div>
</div>
<svelte:window onresize={handleResize} />

<style>
	.pet-pos {
		transform: translateX(var(--doge-offset, 1));
	}
	.flip {
		transform: scaleX(-1);
	}
</style>
