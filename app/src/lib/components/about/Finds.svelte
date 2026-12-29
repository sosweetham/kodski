<script lang="ts">
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';

	/** Favourite things on the internet. `kept` is a copy on this site, for the day the original goes away. */
	const finds = [
		{
			title: 'New Programming Jargon',
			by: 'Jeff Atwood, Coding Horror',
			year: 2012,
			line: 'Thirty terms programmers made up, from Yoda conditions to Jenga code.',
			href: 'https://blog.codinghorror.com/new-programming-jargon/',
			kept: '/about/new-programming-jargon'
		}
	];
	const link =
		'bg-foreground/8 hover:bg-primary/20 focus-visible:ring-ring inline-flex min-h-10 items-center gap-1 rounded-full px-3.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 sm:min-h-9';
</script>

<ul class="not-prose my-4 grid list-none gap-3 p-0">
	{#each finds as f (f.href)}
		<!-- the card is inside the li: the site's list styles set the padding of every li in running text -->
		<li class="m-0 p-0!">
			<article
				class="bg-card text-card-foreground flex max-w-[65ch] flex-col gap-2 rounded-xl border p-4"
			>
				<h3 class="text-lg leading-snug font-bold">{f.title}</h3>
				<p class="text-muted-foreground text-sm">{f.by}, {f.year}</p>
				<p>{f.line}</p>
				<div class="flex flex-wrap gap-2 pt-1">
					<a class={link} href={f.href} target="_blank" rel="noopener noreferrer">
						Original <ArrowUpRight class="size-3.5 opacity-60" aria-hidden="true" />
					</a>
					<a class={link} href={f.kept}>
						Kept copy <ArrowRight class="size-3.5 opacity-60" aria-hidden="true" />
					</a>
				</div>
			</article>
		</li>
	{/each}
</ul>
