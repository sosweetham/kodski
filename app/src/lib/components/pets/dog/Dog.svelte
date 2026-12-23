<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import Pet from '../Pet.svelte';

	let props: HTMLAttributes<HTMLDivElement> = $props();
</script>

<Pet species="dog" {...props} />
