<script lang="ts">
	import type { Snippet } from 'svelte';

	/** The grid the <Lesson> cards stand in: one, two or four to a row. */
	let { children }: { children?: Snippet } = $props();
</script>

<div class="lessons not-prose">
	{@render children?.()}
</div>

<style>
	.lessons {
		display: grid;
		gap: 1rem;
		margin-block: 1rem 0.5rem;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
	}
</style>
