<script lang="ts">
	import Crumbs from '$lib/components/Crumbs.svelte';

	let { data } = $props();

	function toStr(val: unknown): string {
		if (val == null) return '';
		if (typeof val === 'string') return val;
		if (typeof val === 'object' && val !== null) {
			const v = val as Record<string, unknown>;
			return (v['@value'] ?? v.value ?? '').toString();
		}
		return String(val);
	}
</script>

<Crumbs items={[{ label: 'Home', href: '/' }, { label: 'Publications' }]} />

<h1 class="mb-4 text-5xl font-bold break-words sm:text-7xl">Publications</h1>

<p class="prose text-inherit mb-8">
	Research and academic publications. Full record at
	<a class="orcid-link" href="https://orcid.org/0000-0002-7870-6367" target="_blank" rel="noopener noreferrer">ORCID</a>.
</p>

{#if data.works?.length > 0}
	<ul class="list-none p-0 space-y-6">
		{#each data.works as work, i (i)}
			{@const workType = toStr(work.type)}
			{@const workJournal = toStr(work.journal)}
			{@const workYear = toStr(work.year)}
			<li class="bg-card text-card-foreground rounded-xl border p-4">
				<h2 class="h4 mb-2">{toStr(work.title)}</h2>
				<div class="text-muted-foreground space-y-1 text-sm">
					{#if workType}
						<p class="capitalize">{workType.replace(/-/g, ' ')}</p>
					{/if}
					{#if workJournal}
						<p><em>{workJournal}</em></p>
					{/if}
					{#if workYear}
						<p>{workYear}</p>
					{/if}
					{#if work.doiUrl}
						<p>
							<a href={work.doiUrl} target="_blank" rel="noopener noreferrer" class="anchor">
								DOI: {toStr(work.doi) || 'Link'}
							</a>
						</p>
					{/if}
				</div>
			</li>
		{/each}
	</ul>
{:else}
	<p class="prose text-inherit">No publications found.</p>
{/if}
