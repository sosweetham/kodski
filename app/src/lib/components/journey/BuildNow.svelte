<script lang="ts">
	import { now } from '$lib/journey/data';

	/** The closing beat: a few lines on how I build now, plus the guard rails. */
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
	<dl class="grid grid-cols-3 gap-3 pt-2">
		{#each now.rails as rail (rail.label)}
			<div>
				<dd class="gotham-ultra text-3xl leading-none md:text-4xl">{rail.value}</dd>
				<dt class="text-muted-foreground mt-1 text-sm leading-tight">{rail.label}</dt>
			</div>
		{/each}
	</dl>
</div>
