<script lang="ts">
	import { page } from '$app/state';
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';
</script>

<svelte:head>
	<title>{page.status} | Kodski</title>
</svelte:head>

<div class="flex h-[calc(100dvh-162.5px)] flex-col items-center justify-center gap-2 text-center">
	<h1 class="h1">{page.status}</h1>
	<p>{page.error?.message}</p>
	<a href="/blog" class="anchor mt-2 inline-flex min-h-10 items-center gap-1.5">
		<ArrowLeft class="size-4" aria-hidden="true" /> All posts
	</a>
</div>
