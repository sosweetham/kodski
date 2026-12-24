<script lang="ts" module>
	/** every word on the error page: reword here */
	const copy = {
		missing: { line: 'Nothing lives here.', emote: 'pepehmm.png' },
		offline: { line: 'You are offline. That one is not on me.', emote: 'blobfoxfacepalm.png' },
		broken: { line: 'That broke. Not your fault.', emote: 'blobfoxtableflip.png' },
		retry: 'Try again',
		home: 'Take me home'
	};
</script>

<script lang="ts">
	import { browser } from '$app/environment';
	import { page } from '$app/state';
	import RotateCw from '@lucide/svelte/icons/rotate-cw';

	// a navigation that fails with the network gone lands here too (it is a 500 then)
	const kind = $derived(
		page.status === 404 ? 'missing' : browser && !navigator.onLine ? 'offline' : 'broken'
	);
	let emote = $state(true);
	const pillBase =
		'inline-flex h-11 items-center gap-2 rounded-full px-5 font-bold transition-transform hover:scale-105';
</script>

<svelte:head>
	<title>{page.status} | Kodski</title>
</svelte:head>

<div class="flex min-h-[calc(100dvh-14rem)] flex-col items-center justify-center gap-3 text-center">
	<!-- with the network gone the emote cannot load either: drop it, never a broken-image box -->
	{#if emote}
		<img
			src="/emojis/{copy[kind].emote}"
			alt=""
			class="size-16 object-contain"
			onerror={() => (emote = false)}
		/>
	{/if}
	<h1 class="gotham-ultra status">{page.status}</h1>
	<p class="text-lg text-balance">{copy[kind].line}</p>
	<div class="mt-3 flex flex-wrap justify-center gap-3">
		{#if kind !== 'missing'}
			<!-- a real page load of this address, so it also works when the scripts are what broke -->
			<a
				href={page.url.pathname + page.url.search}
				data-sveltekit-reload
				class="{pillBase} bg-primary text-primary-foreground"
			>
				<RotateCw class="size-4" aria-hidden="true" />{copy.retry}
			</a>
		{/if}
		<a
			href="/"
			data-sveltekit-reload={kind === 'missing' ? undefined : true}
			class="{pillBase} {kind === 'missing'
				? 'bg-primary text-primary-foreground'
				: 'border-foreground/20 bg-card border'}"
		>
			{copy.home}
		</a>
	</div>
</div>

<style>
	.status {
		font-size: clamp(4rem, 22vw, 9rem);
		line-height: 1;
	}
</style>
