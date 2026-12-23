<script lang="ts">
	import type { Snippet } from 'svelte';
	import { fade } from 'svelte/transition';

	let { url = '', children }: { url?: string; children: Snippet } = $props();
</script>

{#key url}
	<div class="h-full" in:fade|global>
		{@render children()}
	</div>
{/key}
