<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';
	import PageHeader from '$lib/components/PageHeader.svelte';

	let { data } = $props();

	const kindLabels: Record<string, string> = {
		employment: 'Employment',
		education: 'Education',
		distinction: 'Award / Distinction',
		'invited-position': 'Invited Position',
		membership: 'Membership',
		qualification: 'Qualification',
		service: 'Service'
	};

	function formatDateRange(item: {
		kind: string;
		startYear?: string;
		startMonth?: string;
		endYear?: string;
		endMonth?: string;
	}): string {
		const start = item.startYear
			? item.startMonth
				? `${item.startYear}-${String(item.startMonth).padStart(2, '0')}`
				: item.startYear
			: '';
		if (!start) return '';
		// Distinctions/awards are single-date (no end date), not a range
		if (item.kind === 'distinction') return start;
		const end = item.endYear
			? item.endMonth
				? `${item.endYear}-${String(item.endMonth).padStart(2, '0')}`
				: item.endYear
			: 'Present';
		return `${start} – ${end}`;
	}

	function formatLocation(item: { city?: string; region?: string; country?: string }): string {
		const parts = [item.city, item.region, item.country].filter(Boolean);
		return parts.join(', ');
	}
</script>

<Seo title="Achievements" description="Hackathon wins, awards and work, from my ORCID record." />

<PageHeader title="Achievements">
	Professional activities from
	<a class="anchor orcid-link" href="https://orcid.org/0000-0002-7870-6367" target="_blank" rel="noopener noreferrer">ORCID</a>.
</PageHeader>

{#if data.activities?.length > 0}
	<ul class="grid list-none gap-4 p-0 md:grid-cols-2">
		{#each data.activities as item, i (i)}
			<li class="bg-card text-card-foreground rounded-xl border p-4">
				<div class="flex flex-wrap gap-2 items-center mb-2">
					<span class="bg-primary text-primary-foreground rounded-full px-2.5 py-0.5 text-xs font-bold">
						{kindLabels[item.kind] ?? item.kind}
					</span>
					{#if item.startYear || item.endYear}
						<span class="text-muted-foreground text-sm">{formatDateRange(item)}</span>
					{/if}
				</div>
				<h2 class="h4 mb-1">{item.roleTitle}</h2>
				{#if item.department}
					<p class="text-muted-foreground mb-1 text-sm">{item.department}</p>
				{/if}
				<p class="font-medium">{item.organization}</p>
				{#if formatLocation(item)}
					<p class="text-muted-foreground text-sm">{formatLocation(item)}</p>
				{/if}
				{#if item.url}
					<p class="mt-2">
						<!-- the ::after pads the one-line link out to a 40px tap target -->
						<a
							href={item.url}
							target="_blank"
							rel="noopener noreferrer"
							class="anchor relative text-sm after:absolute after:-inset-x-2 after:-inset-y-3"
						>
							View details →
						</a>
					</p>
				{/if}
			</li>
		{/each}
	</ul>
{:else}
	<p class="prose text-inherit">No professional activities found.</p>
{/if}
