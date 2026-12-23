<script lang="ts">
	import Stylish from '$lib/components/Stylish.svelte';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import { teaser } from '$lib/journey/data';
	import YearBars from './YearBars.svelte';
</script>

<!-- home page section: the growth at a glance, links to /journey -->
<section
	class="flex min-h-[calc(100dvh-6rem)] w-full snap-start flex-col justify-center pt-4 pb-16 lg:py-16"
>
	<div class="flex w-full flex-wrap justify-center gap-x-3 gap-y-0 text-center">
		<span class="gotham-ultra text-4xl sm:text-5xl">{teaser.before}</span>
		<Stylish class="gotham-ultra text-4xl sm:text-5xl" banner={teaser.banner}>{teaser.hot}</Stylish>
		<span class="gotham-ultra text-4xl sm:text-5xl">{teaser.after}</span>
	</div>

	<YearBars class="mx-auto mt-8 w-full max-w-4xl" height={280} annotate={false} />

	<div
		class="mx-auto mt-8 flex w-full max-w-4xl flex-wrap items-center justify-between gap-x-6 gap-y-4"
	>
		<p class="text-xl md:text-2xl">
			From <Stylish banner={teaser.fromBanner}>{teaser.from}</Stylish>
			to <Stylish banner={teaser.toBanner}>{teaser.to}</Stylish>.
		</p>
		<a
			href="/journey"
			class="bg-primary text-primary-foreground inline-flex h-12 items-center gap-2 rounded-full px-6 text-lg font-bold transition-transform hover:scale-105"
		>
			{teaser.cta}
			<ArrowRight class="size-5" />
		</a>
	</div>
</section>
