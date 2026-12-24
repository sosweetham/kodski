<script lang="ts">
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import { writeUp } from '$lib/journey/data';

	/** The pill that takes a card to its write-up on the blog. `slug` is a file name in src/posts. */
	let {
		slug,
		label = writeUp.label,
		class: className = ''
	}: { slug: string; label?: string; class?: string } = $props();
</script>

<a
	href="/blog/{slug}"
	class="bg-foreground/8 hover:bg-primary/20 inline-flex min-h-10 shrink-0 items-center gap-1 rounded-full px-3.5 text-sm font-medium whitespace-nowrap transition-colors pointer-fine:sm:min-h-9 {className}"
>
	{label}
	<ArrowRight class="size-3.5 opacity-60" aria-hidden="true" />
</a>
