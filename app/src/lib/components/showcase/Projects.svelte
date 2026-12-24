<script lang="ts">
	import type { Snippet } from 'svelte';

	/**
	 * Rows of <Project> cards inside a post: one, two, three or four to a row, by the room there is.
	 * A last row that is not full stretches to the edge, so a section never ends beside a hole.
	 */
	let { children }: { children?: Snippet } = $props();
</script>

<div class="room not-prose">
	<div class="projects">
		{@render children?.()}
	</div>
</div>

<style>
	.room {
		container: projects / inline-size;
		margin-block: 1rem 0.5rem;
	}
	/* --n: cards to a row; --wide: how many of those a `wide` card takes */
	.projects {
		--n: 1;
		--wide: 1;
		--gap: 1rem;
		display: flex;
		flex-wrap: wrap;
		gap: var(--gap);
	}
	@container projects (min-width: 34rem) {
		.projects {
			--n: 2;
		}
	}
	@container projects (min-width: 54rem) {
		.projects {
			--n: 3;
		}
	}
	@container projects (min-width: 72rem) {
		.projects {
			--n: 4;
			--wide: 2;
		}
	}
</style>
