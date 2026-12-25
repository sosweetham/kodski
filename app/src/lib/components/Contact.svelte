<script lang="ts">
	import Check from '@lucide/svelte/icons/check';
	import Copy from '@lucide/svelte/icons/copy';
	import Mail from '@lucide/svelte/icons/mail';
	import { contact } from '$lib/contact';
	import Stylish from './Stylish.svelte';

	/** The "contact me" block: sits at the end of every page, and alone on /contact. Its words are in $lib/contact. */
	let { class: className = '' }: { class?: string } = $props();

	let copied = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;
	const copy = async () => {
		try {
			await navigator.clipboard.writeText(contact.email);
			copied = true;
			clearTimeout(timer);
			timer = setTimeout(() => (copied = false), 1800);
		} catch {
			// no clipboard here (an old browser, or a page that is not secure): the mail link still works
		}
	};
	$effect(() => () => clearTimeout(timer));

	const pill =
		'bg-foreground/8 hover:bg-primary/20 focus-visible:ring-ring inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors outline-none focus-visible:ring-2';
</script>

<section
	id="contact"
	aria-labelledby="contact-title"
	class="contact bg-card/70 text-card-foreground rounded-2xl border p-5 md:p-8 {className}"
>
	<div class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-10">
		<div>
			<h2 id="contact-title" class="gotham-ultra text-3xl leading-[1.05] sm:text-4xl">
				{contact.title}
				<span class="whitespace-nowrap">
					<Stylish banner={contact.banner}>{contact.hot}</Stylish>
					<img
						src={contact.banner}
						alt=""
						loading="lazy"
						class="ml-1 inline size-[1.1em] object-contain align-[-0.15em]"
					/>
				</span>
			</h2>
			<p class="text-muted-foreground mt-3 max-w-prose text-base sm:text-lg">{contact.line}</p>
		</div>

		<div class="flex flex-col gap-3 lg:items-end">
			<div class="flex flex-wrap items-center gap-2">
				<a
					href="mailto:{contact.email}"
					class="bg-primary text-primary-foreground focus-visible:ring-ring inline-flex h-12 items-center gap-2.5 rounded-full px-5 text-base font-bold transition-transform outline-none hover:scale-105 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent sm:text-lg"
				>
					<Mail class="size-5" aria-hidden="true" />
					{contact.email}
				</a>
				<button type="button" class={pill} onclick={copy} aria-live="polite">
					{#if copied}
						<Check class="size-4" aria-hidden="true" /> Copied
					{:else}
						<Copy class="size-4" aria-hidden="true" /> Copy
					{/if}
				</button>
			</div>
			<ul class="flex flex-wrap gap-2 lg:justify-end">
				{#each contact.links as link (link.href)}
					<li>
						<a class={pill} href={link.href} target="_blank" rel="noopener noreferrer">
							{#if link.themed}
								<img src="/icons/{link.icon}-Light.svg" alt="" class="size-5 dark:hidden" />
								<img src="/icons/{link.icon}-Dark.svg" alt="" class="hidden size-5 dark:block" />
							{:else}
								<img src="/icons/{link.icon}.svg" alt="" class="size-5" />
							{/if}
							{link.label}
						</a>
					</li>
				{/each}
			</ul>
		</div>
	</div>
	<p class="text-muted-foreground mt-5 border-t pt-4 text-sm">
		On Discord I'm <b class="text-foreground">{contact.discord.name}</b>. {contact.discord.note}
	</p>
</section>

<style>
	@media (prefers-reduced-motion: reduce) {
		.contact :global(a) {
			transition: none;
		}
		.contact :global(a:hover) {
			transform: none;
		}
	}
</style>
