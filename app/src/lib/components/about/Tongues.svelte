<script lang="ts">
	/**
	 * The languages I speak and the two I am learning, each as its own hello.
	 * The streak is a count on a given day (from my lesson app, 23 Dec 2026), so it is written with its date.
	 */
	const tongues = [
		{ hello: 'नमस्ते', lang: 'hi', name: 'Hindi' },
		{ hello: 'Hello', lang: 'en', name: 'English' },
		{ hello: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ', lang: 'pa', name: 'Punjabi' },
		{ hello: 'こんにちは', lang: 'ja', name: 'Japanese', level: 'N5 level', note: 'a lesson a day' },
		{ hello: 'Bonjour', lang: 'fr', name: 'French', level: 'A2 level', note: 'at Alliance Française' }
	];
</script>

<div class="not-prose tongues my-4 grid gap-3">
	{#each tongues as t (t.name)}
		<div class="bg-card/60 flex flex-col justify-between gap-3 rounded-xl border p-4" class:learning={!!t.level}>
			<p class="hello m-0" lang={t.lang}>{t.hello}</p>
			<div>
				<p class="m-0 font-bold">{t.name}</p>
				{#if t.level}
					<p class="text-muted-foreground m-0 text-sm">{t.level}, still learning</p>
					<p class="text-muted-foreground m-0 text-sm">{t.note}</p>
				{/if}
			</div>
		</div>
	{/each}
	<div class="streak bg-card/60 flex flex-col justify-between gap-2 rounded-xl border p-4">
		<p class="gotham-ultra m-0 text-4xl leading-none tabular-nums sm:text-5xl">1,321</p>
		<div>
			<p class="m-0 font-bold">days in a row</p>
			<p class="text-muted-foreground m-0 text-sm">Japanese, since 13 May 2023. Counted on 23 Dec 2026.</p>
		</div>
	</div>
</div>

<style>
	.tongues {
		grid-template-columns: repeat(auto-fit, minmax(9.5rem, 1fr));
	}
	.hello {
		font-size: 1.6rem;
		line-height: 1.25;
		font-weight: 700;
		color: var(--link);
	}
	.learning {
		border-style: dashed;
	}
	.streak {
		border-color: color-mix(in oklab, var(--primary) 55%, var(--border));
		background: color-mix(in oklab, var(--primary) 10%, transparent);
	}
</style>
