<script lang="ts">
	import Stylish from '$lib/components/Stylish.svelte';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import { teaser } from '$lib/journey/data';
	import YearBars from './YearBars.svelte';
	import { untrack } from 'svelte';

	// the chart takes what the snap screen (100dvh - 6rem) has left, up to 280px, so the section stays one screen
	let section = $state<HTMLElement>();
	let viewport = $state(844);
	let content = $state(0);
	let chart = $state(280);
	const pad = $derived.by(() => {
		void viewport;
		if (!section) return 80;
		const cs = getComputedStyle(section);
		return parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
	});
	$effect(() => {
		if (!content) return;
		// `content` was measured with the chart as it is now, so the difference is everything else
		const rest = content - untrack(() => chart);
		chart = Math.round(Math.max(120, Math.min(280, viewport - 96 - pad - rest)));
	});
</script>

<svelte:window bind:innerHeight={viewport} />

<!-- home page section: the growth at a glance, links to /journey -->
<section
	bind:this={section}
	class="teaser flex min-h-[calc(100dvh-6rem)] w-full snap-start flex-col justify-center pt-4 pb-16 max-sm:[@media(max-height:760px)]:pb-12 lg:py-16"
>
	<div bind:clientHeight={content}>
		<h2 class="title flex w-full flex-wrap justify-center gap-x-3 gap-y-0 text-center">
			<span class="gotham-ultra text-4xl sm:text-5xl">{teaser.before}</span>
			<Stylish class="gotham-ultra text-4xl sm:text-5xl" banner={teaser.banner}
				>{teaser.hot}</Stylish
			>
			<span class="gotham-ultra text-4xl sm:text-5xl">{teaser.after}</span>
		</h2>

		<YearBars
			class="teaser-chart mx-auto mt-8 max-sm:[@media(max-height:760px)]:mt-4 w-full max-w-4xl"
			height={chart}
			annotate={false}
		/>

		<div
			class="foot mx-auto mt-8 max-sm:[@media(max-height:760px)]:mt-4 flex w-full max-w-4xl flex-wrap items-center justify-between gap-x-6 gap-y-4"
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
	</div>
</section>

<style>
	/* the shortest phones (320x568): a tighter title, gaps and top padding, so the section is exactly one screen
	   and the "Scroll for more" pill stays clear of the button */
	@media (max-width: 639px) and (max-height: 600px) {
		.teaser {
			padding-top: 0.25rem;
		}
		.title :global(*) {
			font-size: 1.875rem;
			line-height: 2.125rem;
		}
		.teaser :global(.teaser-chart),
		.foot {
			margin-top: 0.5rem;
		}
		.foot {
			row-gap: 0.5rem;
		}
	}
</style>
