<script lang="ts">
	import { now } from '$lib/journey/data';
	import PostLink from './PostLink.svelte';

	/** Where the trip ends: a few lines on how I build now, and what is out there to install. */
	let { class: className = '' }: { class?: string } = $props();
</script>

<div class="max-w-3xl space-y-4 text-xl md:text-2xl {className}">
	{#each now.lines as line, i (i)}
		<p>
			{line}
			{#if i === now.lines.length - 1}
				<img
					src="/emojis/{now.emoji}"
					alt=""
					loading="lazy"
					class="ml-1 inline size-[1.6em] rounded-sm object-cover align-[-0.4em]"
				/>
			{/if}
		</p>
	{/each}
</div>
<PostLink slug={now.post} class="mt-6" />

<dl class="mt-8 grid max-w-3xl grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-4">
	{#each now.rails as rail (rail.label)}
		<div>
			<dd class="gotham-ultra text-4xl leading-none md:text-5xl">{rail.value}</dd>
			<dt class="text-muted-foreground mt-1.5 text-sm leading-tight md:text-base">
				{#if rail.href}
					<a
						class="reg inline-flex min-h-10 items-start"
						href={rail.href}
						target="_blank"
						rel="noopener noreferrer">{rail.label}</a
					>
				{:else}
					{rail.label}
				{/if}
			</dt>
		</div>
	{/each}
</dl>

<style>
	.reg {
		text-decoration: underline;
		text-decoration-color: color-mix(in oklab, var(--foreground) 35%, transparent);
		text-underline-offset: 4px;
	}
	.reg:hover {
		text-decoration-color: var(--primary);
	}
</style>
