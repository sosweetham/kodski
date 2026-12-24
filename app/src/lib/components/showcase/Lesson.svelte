<script lang="ts">
	import ArrowRight from '@lucide/svelte/icons/arrow-right';

	/** One thing a project taught me, in a line, with the write-up it comes from. The whole card is the link. */
	let {
		n,
		line,
		from,
		post
	}: {
		/** its place in the list: '01' */
		n: string;
		line: string;
		/** the project it comes from */
		from: string;
		/** the write-up: a file name in src/posts, without .svx */
		post: string;
	} = $props();
</script>

<a
	href="/blog/{post}"
	class="lesson bg-card text-card-foreground focus-visible:ring-ring flex flex-col justify-between gap-5 rounded-xl border p-4 no-underline outline-none focus-visible:ring-2"
>
	<div>
		<span class="gotham-ultra num text-2xl leading-none" aria-hidden="true">{n}</span>
		<p class="m-0 mt-2 text-lg leading-snug font-bold text-balance">{line}</p>
	</div>
	<span class="text-muted-foreground inline-flex items-center gap-1 text-sm font-medium">
		{from}
		<ArrowRight class="arrow size-3.5" aria-hidden="true" />
	</span>
</a>

<style>
	.lesson {
		transition:
			transform 0.2s,
			border-color 0.2s;
	}
	.num {
		color: var(--link, var(--primary));
		opacity: 0.85;
	}
	.lesson:hover,
	.lesson:focus-visible {
		transform: translateY(-0.2rem);
		border-color: var(--primary);
	}
	.lesson :global(.arrow) {
		transition: transform 0.2s;
	}
	.lesson:hover :global(.arrow) {
		transform: translateX(0.2rem);
	}
	@media (prefers-reduced-motion: reduce) {
		.lesson,
		.lesson :global(.arrow) {
			transition: none;
		}
		.lesson:hover,
		.lesson:focus-visible {
			transform: none;
		}
	}
</style>
