<script lang="ts">
	import '../app.css';
	import { ModeWatcher } from 'mode-watcher';
	import { afterNavigate, onNavigate } from '$app/navigation';
	import { navigating, page, updated } from '$app/state';
	import { onMount } from 'svelte';
	import Header from '$lib/fragments/Header/Header.svelte';
	import Transition from '$lib/components/Transition.svelte';
	import { footer } from '$lib/stores/footer.svelte';
	import RssLink from '$lib/components/RssLink.svelte';
	import Contact from '$lib/components/Contact.svelte';

	let { data, children } = $props();

	/** what scrolls: #page, or on home its snap container once that can take focus */
	const scrollRoot = () => {
		const main = document.getElementById('page');
		return main?.querySelector<HTMLElement>('.snap-y[tabindex]') ?? main;
	};

	afterNavigate(({ type, to }) => {
		// a hash link: the browser scrolls to and focuses its target
		if (to?.url.hash) return;
		// #page is the scroll root, so SvelteKit's own scroll reset never reaches it
		if (type !== 'popstate' && type !== 'enter') {
			document.getElementById('page')?.scrollTo({ top: 0, behavior: 'instant' });
		}
		// and the keyboard only scrolls what has focus: without this PageDown, Space and the arrows do
		// nothing until you click the page. Left alone when something inside already has it
		const root = scrollRoot();
		if (root && !root.contains(document.activeElement)) root.focus({ preventScroll: true });
	});

	// pages set their own "X | Kodski"; this is for a page that sets none. Read once, on purpose: a
	// title that followed the page state could overwrite the one the next page has just set
	const firstTitle = page.error ? `${page.status} | Kodski` : 'Kodski';
	// a page's title is only written when it mounts, so a page without one would keep the last
	// page's: every client navigation starts from the default instead
	onNavigate(() => {
		document.title = 'Kodski';
	});

	// a lazy chunk that vanished in a deploy: load the new version instead of leaving a hole.
	// (route chunks are SvelteKit's job: it already falls back to a full page load for those)
	onMount(() => {
		const onPreloadError = async () => {
			if (!navigating.to && (await updated.check())) location.reload();
		};
		window.addEventListener('vite:preloadError', onPreloadError);
		return () => window.removeEventListener('vite:preloadError', onPreloadError);
	});

	function skipToContent(event: MouseEvent) {
		event.preventDefault();
		scrollRoot()?.focus({ preventScroll: true });
	}
</script>

<svelte:head>
	<title>{firstTitle}</title>
</svelte:head>

<ModeWatcher disableTransitions={false} />

<div class="flex h-full flex-col overflow-hidden">
	<!-- first tab stop: jumps over the pets and the nav. Without scripts it is a plain #page link -->
	<a href="#page" class="skip-link" onclick={skipToContent}>Skip to content</a>
	<Header />
	<!-- #page is the scroll root of every route except home (home scrolls inside its own .snap-y) -->
	<main
		id="page"
		tabindex="-1"
		class="flex flex-1 flex-col overflow-x-hidden overflow-y-auto outline-none motion-safe:scroll-smooth"
	>
		<div class="container mx-auto mt-24 flex-1 px-4">
			<Transition url={data.url}>
				{@render children()}
			</Transition>
		</div>
		<!-- every page but home and /contact itself ends on the way to reach me -->
		{#if page.url.pathname !== '/' && page.url.pathname !== '/contact'}
			<div class="container mx-auto mt-16 px-4">
				<Contact />
			</div>
		{/if}
		{#if page.url.pathname !== '/' || footer.visible}
			<footer class="container mx-auto mt-12 px-4 pb-4">
				<hr class="mb-3" />
				<p class="text-muted-foreground text-center text-sm text-balance">
					I enjoyed making this, I hope you enjoyed reading it :D
					<span class="text-foreground ml-1 inline-flex items-center gap-4 align-middle font-medium">
						<a
							href="/contact"
							class="inline-flex min-h-10 items-center underline underline-offset-4">Contact me</a
						>
						<RssLink class="min-h-10 underline underline-offset-4" />
					</span>
				</p>
			</footer>
		{/if}
	</main>
</div>

<style>
	/* parked above the screen until it takes focus */
	.skip-link {
		position: fixed;
		top: 0.5rem;
		left: 0.5rem;
		z-index: 60;
		transform: translateY(-300%);
		border-radius: 9999px;
		background: var(--primary);
		padding: 0.5rem 1rem;
		font-weight: 700;
		color: var(--primary-foreground);
	}
	.skip-link:focus {
		transform: none;
	}

	/* phones: the menu button and its pet float over the text column, so the page fades out before it
	   reaches them. Solid again from 92px, and a page starts at 96px: nothing is eaten at its top */
	@media (max-width: 639.98px) {
		#page {
			-webkit-mask-image: linear-gradient(to bottom, transparent 2rem, #000 5.75rem);
			mask-image: linear-gradient(to bottom, transparent 2rem, #000 5.75rem);
		}
	}
</style>
