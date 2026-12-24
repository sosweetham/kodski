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
					<!-- 24px of text, 40px to hit: the ::after pads it out without moving the title -->
					<Breadcrumb.Link
						href={item.href}
						class="text-link relative underline underline-offset-2 after:absolute after:-inset-x-2 after:-inset-y-2"
						>{item.label}</Breadcrumb.Link
					>
				{:else}
					<Breadcrumb.Page>{item.label}</Breadcrumb.Page>
				{/if}
			</Breadcrumb.Item>
		{/each}
	</Breadcrumb.List>
</Breadcrumb.Root>
