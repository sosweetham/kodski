<script lang="ts">
	import '../app.css';
	import { ModeWatcher } from 'mode-watcher';
	import { page } from '$app/state';
	import Header from '$lib/fragments/Header/Header.svelte';
	import Transition from '$lib/components/Transition.svelte';
	import { footer } from '$lib/stores/footer.svelte';

	let { data, children } = $props();
</script>

<ModeWatcher disableTransitions={false} />

<div class="flex h-full flex-col overflow-hidden">
	<Header />
	<!-- #page is the scroll root of every route except home (home scrolls inside its own .snap-y) -->
	<main id="page" class="flex flex-1 flex-col overflow-x-hidden overflow-y-auto scroll-smooth">
		<div class="container mx-auto mt-24 flex-1 px-4">
			<Transition url={data.url}>
				{@render children()}
			</Transition>
		</div>
		{#if page.url.pathname !== '/' || footer.visible}
			<footer class="container mx-auto mt-6 mb-2 px-4">
				<hr class="mb-2" />
				<div class="text-center">I enjoyed making this, I hope you enjoyed reading it :D</div>
			</footer>
		{/if}
	</main>
</div>
