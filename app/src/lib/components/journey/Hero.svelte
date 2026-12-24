<script lang="ts">
	import Stylish from '$lib/components/Stylish.svelte';
	import CareerSkyline from '$lib/components/ThreeD/CareerSkyline/CareerSkyline.svelte';
	import { accounts, full, hero, stats } from '$lib/journey/data';
	import Lazy from './Lazy.svelte';
</script>

<section class="items-center gap-10 lg:flex lg:min-h-[calc(100dvh-15rem)]">
	<div class="w-full lg:w-1/2">
		<h1 class="gotham-ultra big">
			<span class="rise block" style="--i: 0">{hero.number} {hero.unit}</span>
			<span class="rise block" style="--i: 1">
				<Stylish banner={hero.banner}>{hero.verb}</Stylish>
				<img
					src="/emojis/{hero.emoji}"
					alt=""
					class="inline aspect-square h-[0.8em] align-baseline"
				/>
			</span>
		</h1>
		<p class="rise mt-4 text-2xl" style="--i: 2">{hero.line}</p>

		<dl class="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
			{#each stats as stat, i (stat.label)}
				<div class="rise" style="--i: {i + 3}">
					<dd class="gotham-ultra text-4xl leading-none sm:text-5xl lg:text-4xl 2xl:text-5xl">
						{stat.plain ? stat.value : full(stat.value)}
					</dd>
					<dt class="text-muted-foreground mt-1.5 text-sm md:text-base">{stat.label}</dt>
				</div>
			{/each}
		</dl>
	</div>

	<figure class="mt-10 w-full lg:mt-0 lg:w-1/2">
		<Lazy class="mx-auto aspect-square w-full max-w-lg lg:aspect-[5/4] lg:max-w-none">
			<CareerSkyline />
		</Lazy>
		<figcaption
			class="text-muted-foreground relative -mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 text-center text-sm lg:-mt-12"
		>
			<span class="w-full">{hero.skylineCaption}</span>
			{#each accounts as a, i (a.id)}
				<span class="inline-flex items-center gap-1.5">
					<span class="size-2.5 rounded-[3px] {i === 0 ? 'bg-secondary' : 'bg-primary'}"
					></span>@{a.id}
				</span>
			{/each}
		</figcaption>
	</figure>
</section>

<style>
	.big {
		font-size: clamp(3.5rem, 17vw, 6rem);
		line-height: 1.02;
	}
	/* wide screens: the heading is as loud as the skyline next to it */
	@media (min-width: 1280px) {
		.big {
			font-size: 7.5rem;
		}
	}
	/* `backwards`, not `both`: an animation that keeps filling after it ends keeps a transform on the line, and
	   that pins the hover meme inside "deep." to the line instead of the pointer */
	.rise {
		animation: rise 700ms cubic-bezier(0.22, 1, 0.36, 1) backwards;
		animation-delay: calc(var(--i) * 80ms);
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(18px);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.rise {
			animation: none;
		}
	}
</style>
