<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes } from 'svelte/elements';

	let {
		class: className = '',
		children,
		...rest
	}: HTMLAnchorAttributes & { children?: Snippet } = $props();
</script>

<a {...rest} class="text-inherit {className}">{@render children?.()}</a>
