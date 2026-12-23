<script lang="ts">
	import Stylish from '$lib/components/Stylish.svelte';
	import { accounts, handover, years } from '$lib/journey/data';

	/** Why there are two GitHub accounts: the old name, the nickname, and when the commits moved over. */
	let { class: className = '' }: { class?: string } = $props();

	const [old, current] = accounts;
	const share = years.map((y) => ({
		year: y.year,
		pct: y.total ? Math.round((y.by[current.id] / y.total) * 100) : 0
	}));
	const stripLabel = `${handover.stripCaption}, @${current.id}: ${share.map((s) => `${s.year} ${s.pct}%`).join(', ')}`;
</script>

<div class="grid items-center gap-8 lg:grid-cols-2 lg:gap-14 {className}">
	<div class="border-border bg-card/60 rounded-2xl border p-5 md:p-7">
		<p class="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-lg md:text-xl">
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
		<p class="gotham-ultra nick mt-2">
			<Stylish banner={handover.nickBanner}>{handover.nick.join('·')}</Stylish>
		</p>

		<div class="mt-7 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm md:text-base">
			<span class="inline-flex items-center gap-1.5">
				<span class="old size-2.5 rounded-[3px]"></span>@{old.id}
			</span>
			<span class="text-muted-foreground" aria-hidden="true">→</span>
			<span class="inline-flex items-center gap-1.5">
				<span class="bg-primary size-2.5 rounded-[3px]"></span>@{current.id}
			</span>
		</div>
		<div class="mt-3 grid grid-cols-7 gap-1.5" role="img" aria-label={stripLabel}>
			{#each share as s (s.year)}
				<div title="{s.year}: {s.pct}% @{current.id}">
					<div class="flex h-3 overflow-hidden rounded-full">
						<span class="old" style="width: {100 - s.pct}%"></span>
						<span class="bg-primary flex-1"></span>
					</div>
					<span class="mt-1 block text-center text-xs font-bold">'{String(s.year).slice(2)}</span>
				</div>
			{/each}
		</div>
		<p class="text-muted-foreground mt-2 text-xs md:text-sm">{handover.stripCaption}</p>
	</div>

	<div class="space-y-4 text-xl md:text-2xl">
		{#each handover.lines as line, i (i)}
			<p>{line}</p>
		{/each}
	</div>
</div>

<style>
	.nick {
		font-size: clamp(1.9rem, 9.5vw, 3.5rem);
		line-height: 1.05;
		overflow-wrap: anywhere;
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
