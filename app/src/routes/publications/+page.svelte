<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';
	import PageHeader from '$lib/components/PageHeader.svelte';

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

<Seo title="Publications" description="Research and academic publications, from my ORCID record." />

<PageHeader title="Publications">
	Research and academic publications. Full record at
	<a class="anchor orcid-link" href="https://orcid.org/0000-0002-7870-6367" target="_blank" rel="noopener noreferrer">ORCID</a>.
</PageHeader>

{#if data.works?.length > 0}
	<ul class="grid list-none gap-4 p-0 md:grid-cols-2">
		{#each data.works as work, i (i)}
			{@const workType = toStr(work.type)}
			{@const workJournal = toStr(work.journal)}
			{@const workYear = toStr(work.year)}
			<li class="bg-card text-card-foreground rounded-xl border p-4">
				{#if toStr(work.title)}<h2 class="h4 mb-2">{toStr(work.title)}</h2>{/if}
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
							<a
								href={work.doiUrl}
								target="_blank"
								rel="noopener noreferrer"
								class="anchor relative after:absolute after:-inset-x-2 after:-inset-y-3"
							>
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
