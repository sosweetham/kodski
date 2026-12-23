<script lang="ts">
	import Crumbs from '$lib/components/Crumbs.svelte';
	import BuildNow from '$lib/components/journey/BuildNow.svelte';
	import Builds from '$lib/components/journey/Builds.svelte';
	import EraMark from '$lib/components/journey/EraMark.svelte';
	import EraTimeline from '$lib/components/journey/EraTimeline.svelte';
	import Handover from '$lib/components/journey/Handover.svelte';
	import FunFact from '$lib/components/journey/FunFact.svelte';
	import Hero from '$lib/components/journey/Hero.svelte';
	import LangLanes from '$lib/components/journey/LangLanes.svelte';
	import Published from '$lib/components/journey/Published.svelte';
	import ScopeLadder from '$lib/components/journey/ScopeLadder.svelte';
	import SectionTitle from '$lib/components/journey/SectionTitle.svelte';
	import Upstream from '$lib/components/journey/Upstream.svelte';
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
		<EraMark era="hand" class="mt-8" />
		<ScopeLadder class="mt-6" />
		<EraMark era="agents" class="mt-14 md:mt-20" />
		<Builds class="mt-6" />
		<FunFact class="mt-14" />
	</section>

	<section>
		<SectionTitle {...sections.published} />
		<Published class="mt-8" />
	</section>

	<section>
		<SectionTitle {...sections.upstream} />
		<Upstream class="mt-8" />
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
