<script lang="ts">
	import * as Breadcrumb from '$lib/components/ui/breadcrumb';

	/** Trail of links; an item without href is the current page. */
	let { items }: { items: { label: string; href?: string }[] } = $props();
</script>

<Breadcrumb.Root class="mb-2">
	<Breadcrumb.List class="text-base">
		{#each items as item, i (i)}
			{#if i > 0}<Breadcrumb.Separator />{/if}
			<Breadcrumb.Item>
				{#if item.href}
					<Breadcrumb.Link href={item.href} class="text-link underline underline-offset-2"
						>{item.label}</Breadcrumb.Link
					>
				{:else}
					<Breadcrumb.Page>{item.label}</Breadcrumb.Page>
				{/if}
			</Breadcrumb.Item>
		{/each}
	</Breadcrumb.List>
</Breadcrumb.Root>
