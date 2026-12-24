<script lang="ts">
	import { funFact } from '$lib/journey/data';

	/** A sticky note, stuck right under the card it is about. Drop its `fact` item from the spine to remove it. */
	let { class: className = '' }: { class?: string } = $props();

	// the last word and the emote wrap together
	const words = funFact.line.split(' ');
</script>

<aside class="note {className}">
	<span class="gotham-ultra text-sm tracking-wide uppercase opacity-70">{funFact.label}</span>
	<p class="mt-1 text-lg leading-snug font-medium md:text-xl">
		{words.slice(0, -1).join(' ')}
		<span class="whitespace-nowrap">
			{words[words.length - 1]}
			<img
				src="/emojis/{funFact.emoji}"
				alt=""
				loading="lazy"
				class="ml-1 inline size-[1.5em] object-contain align-[-0.35em]"
			/>
		</span>
	</p>
</aside>

<style>
	.note {
		width: fit-content;
		max-width: min(calc(100% - 2rem), 31rem);
		margin-inline: auto;
		padding: 1rem 1.25rem 1.1rem;
		border-radius: 0.3rem 0.3rem 1.4rem 0.3rem;
		color: #2b2100;
		background: #ffe27a;
		box-shadow: 0 14px 24px -14px rgb(0 0 0 / 0.55);
		rotate: -2deg;
		transition: rotate 200ms ease;
	}
	.note:hover {
		rotate: 1deg;
	}
	@media (prefers-reduced-motion: reduce) {
		.note {
			transition: none;
		}
	}
</style>
