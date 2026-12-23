<script lang="ts">
	import type { Post } from '$lib/types';

	let {
		title = '',
		description = '',
		slug = '',
		date = '',
		categories = [],
		published = true,
		readingTime = ''
	}: Post = $props();
</script>

<a href="/blog/{slug}" class="block h-full">
	<div class="post-tile flex h-full flex-col p-4" data-slug={slug}>
		{#if published}
			<header>
				<div class="flex flex-wrap items-center gap-x-4 gap-y-1">
					<h2 class="font-bold">{title}</h2>
					<div class="flex gap-1">
						{#each categories as category (category)}
							<span class="bg-foreground text-background rounded-full px-2 py-0.5 text-xs font-bold"
								>#{category}</span
							>
						{/each}
					</div>
				</div>
				<hr class="my-2" />
			</header>
			<p class="flex-1">{description}</p>
			<hr class="my-2" />
			<footer class="flex items-center justify-between">
				{new Date(date).toLocaleDateString()}
				<span class="border-foreground/40 rounded-full border px-2 py-0.5 text-xs font-bold"
					>{readingTime}</span
				>
			</footer>
		{/if}
	</div>
</a>
