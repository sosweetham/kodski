<script lang="ts">
	import { langYears, lanes } from '$lib/journey/data';

	/** What the new repos of one year were written in: a dot per repo, the leading language lit up. */
	let { year, class: className = '' }: { year: number; class?: string } = $props();

	const y = $derived(langYears.find((l) => l.year === year));
	const rows = $derived(
		y ? lanes.map((lane) => ({ lane, names: y.cells[lane] })).filter((r) => r.names.length) : []
	);
</script>

{#if y && rows.length}
	<ul class="langs {className}" aria-label="New repos in {year}, by language">
		{#each rows as row (row.lane)}
			<li class:lead={y.lead === row.lane} aria-label="{row.lane}: {row.names.length}">
				<span>{row.lane}</span>
				<span class="dots" aria-hidden="true">
					{#each row.names as name, k (k)}<i title={name}></i>{/each}
				</span>
			</li>
		{/each}
	</ul>
{/if}

<style>
	.langs {
		display: flex;
		flex-wrap: wrap;
		gap: 0.15rem 0.75rem;
		font-size: 0.75rem;
		line-height: 1.3;
		color: var(--muted-foreground);
	}
	li {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
	}
	.lead {
		font-weight: 700;
		color: var(--foreground);
	}
	.dots {
		display: inline-flex;
		flex-wrap: wrap;
		gap: 2px;
	}
	i {
		width: 6px;
		height: 6px;
		border-radius: 999px;
		background: color-mix(in oklab, var(--foreground) 38%, transparent);
	}
	.lead i {
		background: var(--primary);
	}
	@media (min-width: 768px) {
		.langs {
			flex-direction: column;
			align-items: flex-end;
			font-size: 0.8rem;
		}
		li {
			flex-direction: row-reverse;
		}
		.dots {
			justify-content: flex-end;
		}
		i {
			width: 7px;
			height: 7px;
		}
	}
</style>
