<script lang="ts">
	import { page } from '$app/state';
	import Pet from './Pet.svelte';
	import { speciesNames, type SpeciesName } from './species';

	type Slot = { species: SpeciesName; start: number };

	// picked after hydration so the server never renders a different crew
	let crew = $state<Slot[]>([]);

	const shuffle = <T,>(a: T[]) =>
		a
			.map((v) => [Math.random(), v] as const)
			.sort((x, y) => x[0] - y[0])
			.map(([, v]) => v);

	$effect(() => {
		const others = shuffle(speciesNames.filter((n) => n !== 'dog'));
		// the dog always comes along on desktop, plus one or two friends
		const picks = shuffle<SpeciesName>(['dog', ...others.slice(0, Math.random() < 0.5 ? 1 : 2)]);
		crew = picks.map((species, i) => ({
			species,
			start: (i + Math.random() * 0.8) / picks.length
		}));
	});

	// phones only show the first pet: on the post about the dog, that one is the dog
	const shown = $derived(
		page.url.pathname.startsWith('/blog/dog')
			? [...crew].sort((a, b) => Number(b.species === 'dog') - Number(a.species === 'dog'))
			: crew
	);
</script>

<!-- every pet shares one lane; only the first one shows on phones -->
<div class="nav-pets">
	{#each shown as slot, i (slot.species)}
		<Pet species={slot.species} start={slot.start} class={i > 0 ? 'hidden md:block' : ''} />
	{/each}
</div>

<style>
	.nav-pets {
		display: grid;
		align-items: end;
		height: 28px;
	}
	.nav-pets > :global(*) {
		grid-area: 1 / 1;
		min-width: 0;
	}
</style>
