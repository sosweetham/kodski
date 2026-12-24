<!-- also used inside posts, which load on demand: the styles go out inside the page -->
<svelte:options css="injected" />

<script lang="ts">
	import Stylish from '$lib/components/Stylish.svelte';
	import { accounts, handover, years } from '$lib/journey/data';
	import PostLink from './PostLink.svelte';

	/**
	 * Why there are two GitHub accounts: the old name, the nickname, and the year the commits moved over.
	 * `post` is the slug of its write-up.
	 */
	let {
		year,
		post = '',
		class: className = ''
	}: { year: number; post?: string; class?: string } = $props();

	const [old, current] = accounts;
	const row = $derived(years.find((y) => y.year === year));
	const pct = $derived(row?.total ? Math.round((row.by[current.id] / row.total) * 100) : 0);
</script>

<article class="bg-card/60 rounded-2xl border p-4 md:p-6 {className}">
	<h3 class="gotham-ultra text-2xl leading-tight md:text-3xl">
		{handover.title.before}
		<Stylish banner={handover.title.banner}>{handover.title.hot}</Stylish>
	</h3>

	<div class="mt-4 grid items-center gap-x-10 gap-y-4 lg:grid-cols-2">
		<div class="names">
			<p class="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-lg">
				{#each handover.tries as attempt (attempt)}
					<s>{attempt}</s>
				{/each}
				<img
					src="/emojis/{handover.emoji}"
					alt=""
					loading="lazy"
					class="inline size-[1.6em] rounded-sm object-cover"
				/>
			</p>
			<p class="gotham-ultra nick mt-1">
				<Stylish banner={handover.nickBanner}>{handover.nick.join('·')}</Stylish>
			</p>
		</div>
		<div class="space-y-2 text-base md:text-lg">
			{#each handover.lines as line, i (i)}
				<p>{line}</p>
			{/each}
			{#if post}<PostLink slug={post} class="mt-1" />{/if}
		</div>
	</div>

	<!-- this year's contributions, split by account -->
	<div class="mt-5">
		<div
			class="flex h-3 overflow-hidden rounded-full"
			role="img"
			aria-label="{year}: {pct}% of the contributions on @{current.id}"
		>
			<span class="old" style="width: {100 - pct}%"></span>
			<span class="bg-primary flex-1"></span>
		</div>
		<div class="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm">
			<span class="inline-flex items-center gap-1.5">
				<span class="old size-2.5 rounded-[3px]"></span>@{old.id}
			</span>
			<span class="inline-flex items-center gap-1.5">
				<b class="tabular-nums">{pct}%</b>
				<span class="text-muted-foreground"
					>{handover.shareCaption.replace('{year}', String(year))}</span
				>
				<span class="bg-primary size-2.5 rounded-[3px]"></span>@{current.id}
			</span>
		</div>
	</div>
</article>

<style>
	/* the nickname is as big as its column lets it be, on one line */
	.names {
		container-type: inline-size;
	}
	.nick {
		font-size: clamp(1.5rem, 11.5cqw, 3.5rem);
		line-height: 1.05;
		white-space: nowrap;
	}
	/* same hatched fill the year graph uses for the first account */
	.old {
		background:
			repeating-linear-gradient(
				45deg,
				color-mix(in oklab, var(--background) 45%, transparent) 0 2.5px,
				transparent 2.5px 6px
			),
			var(--secondary);
	}
</style>
