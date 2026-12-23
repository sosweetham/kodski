<script lang="ts">
	import Stylish from '$lib/components/Stylish.svelte';

	let {
		before = '',
		hot,
		after = '',
		banner = '',
		caption = '',
		class: className = ''
	}: {
		before?: string;
		hot: string;
		after?: string;
		banner?: string;
		caption?: string;
		class?: string;
	} = $props();
</script>

<hgroup class={className}>
	<h2 class="gotham-ultra flex flex-wrap gap-x-3 text-4xl md:text-5xl">
		{#if before}<span>{before}</span>{/if}
		<Stylish {banner}>{hot}</Stylish>
		{#if after}<span>{after}</span>{/if}
	</h2>
	{#if caption}<p class="text-muted-foreground mt-2 text-base md:text-lg">{caption}</p>{/if}
</hgroup>
