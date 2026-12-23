<script lang="ts">
	import { page } from '$app/state';
</script>

<div class="flex h-[calc(100dvh-162.5px)] flex-col items-center justify-center">
	<h1 class="h1">{page.status}</h1>
	<p>{page.error?.message}</p>
</div>
