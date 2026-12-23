<script lang="ts">
	import Crumbs from '$lib/components/Crumbs.svelte';
	import BuildNow from '$lib/components/journey/BuildNow.svelte';
	import Hero from '$lib/components/journey/Hero.svelte';
	import Published from '$lib/components/journey/Published.svelte';
	import SectionTitle from '$lib/components/journey/SectionTitle.svelte';
	import Spine from '$lib/components/journey/Spine.svelte';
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

	<!-- the trip itself: one chapter per year, in order -->
	<Spine />

	<section>
		<SectionTitle {...sections.published} />
		<Published class="mt-8" />
	</section>

	<section>
		<SectionTitle {...sections.upstream} />
		<Upstream class="mt-8" />
	</section>

	<section>
		<SectionTitle {...sections.now} />
		<BuildNow class="mt-8" />
	</section>
</div>
