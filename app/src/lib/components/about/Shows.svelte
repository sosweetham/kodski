<script lang="ts">
	/** Shows I keep going back to. */
	const shows = [
		'Arcane',
		'Frieren',
		'Fullmetal Alchemist',
		'The Apothecary Diaries',
		'Scooby-Doo',
		'Avatar: The Last Airbender',
		'The Legend of Korra',
		'Suits',
		'Lucifer'
	];
</script>

<ul class="not-prose m-0 my-4 flex list-none flex-wrap gap-2 p-0">
	{#each shows as show (show)}
		<li class="bg-card/60 rounded-full border px-3 py-1.5 text-sm font-medium">{show}</li>
	{/each}
	<li class="text-muted-foreground px-1 py-1.5 text-sm">and a lot more…</li>
</ul>
