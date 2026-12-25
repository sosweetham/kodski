<script lang="ts">
	import Rss from '@lucide/svelte/icons/rss';

	let { class: className = '' }: { class?: string } = $props();
</script>

<!-- a file, not a page: the router stays out of it -->
<a
	href="/rss.xml"
	data-sveltekit-reload
	type="application/rss+xml"
	title="Every post in your feed reader"
	class="inline-flex items-center gap-2 {className}"
>
	<Rss class="size-4 shrink-0 text-[#f26522]" strokeWidth={3} aria-hidden="true" />RSS<span
		class="sr-only">&nbsp;feed</span
	>
</a>
