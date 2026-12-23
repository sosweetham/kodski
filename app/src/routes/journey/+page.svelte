<script lang="ts">
	import Crumbs from '$lib/components/Crumbs.svelte';
	import BuildNow from '$lib/components/journey/BuildNow.svelte';
	import EraTimeline from '$lib/components/journey/EraTimeline.svelte';
	import Handover from '$lib/components/journey/Handover.svelte';
	import Hero from '$lib/components/journey/Hero.svelte';
	import LangLanes from '$lib/components/journey/LangLanes.svelte';
	import ScopeLadder from '$lib/components/journey/ScopeLadder.svelte';
	import SectionTitle from '$lib/components/journey/SectionTitle.svelte';
	import YearBars from '$lib/components/journey/YearBars.svelte';
	import { firstYear, hero, sections } from '$lib/journey/data';
</script>

<svelte:head>
	<title>Journey | Kodski</title>
	<meta
		name="description"
		content="{hero.number} years of shipping, in graphs: from Discord bots in {firstYear} to a VR runtime."
	/>
</svelte:head>

<Crumbs items={[{ label: 'Home', href: '/' }, { label: 'Journey' }]} />

<!-- each <section> is one block: delete it to drop that part of the page -->
<div class="space-y-24 pt-2 pb-16 md:space-y-36">
	<Hero />

	<section>
		<SectionTitle {...sections.graph} />
		<YearBars class="mt-8" />
	</section>

	<section>
		<SectionTitle {...sections.handle} />
		<Handover class="mt-8" />
	</section>

	<section>
		<SectionTitle {...sections.langs} />
		<LangLanes class="mt-8" />
	</section>

	<section>
		<SectionTitle {...sections.scope} />
		<ScopeLadder class="mt-8" />
	</section>

	<section>
		<SectionTitle {...sections.eras} />
		<EraTimeline class="mt-10" />
	</section>

	<section>
		<SectionTitle {...sections.now} />
		<BuildNow class="mt-8" />
	</section>
</div>
