<script lang="ts">
	import type { Snippet } from 'svelte';

	/** Grid of <Project> cards inside a post: as many columns as fit. */
	let { children }: { children?: Snippet } = $props();
</script>

<div class="projects not-prose">
	{@render children?.()}
</div>

<style>
	.projects {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 17rem), 1fr));
		gap: 1rem;
		margin-block: 1rem 0.5rem;
	}
</style>
