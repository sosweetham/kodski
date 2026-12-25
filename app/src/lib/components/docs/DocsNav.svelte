<script lang="ts">
	import { page } from '$app/state';
	import { bySection, docsHref, type DocsPage, type DocsProject } from '$lib/docs';
	import { cn } from '$lib/utils';

	/** The pages of one project, grouped: the sidebar, and the fold-out list on a phone. */
	let { project, pages }: { project: DocsProject; pages: DocsPage[] } = $props();
</script>

<nav aria-label="{project.name} docs">
	<ul class="space-y-4">
		{#each bySection(pages) as section (section.title)}
			<li>
				<p class="text-muted-foreground px-2.5 pb-1 text-xs font-bold tracking-wide uppercase">
					{section.title}
				</p>
				<ul>
					{#each section.pages as doc (doc.slug)}
						{@const href = docsHref(project.slug, doc.slug)}
						{@const here = page.url.pathname === href}
						<li>
							<a
								{href}
								aria-current={here ? 'page' : undefined}
								class={cn(
									'focus-visible:ring-ring flex min-h-10 items-center rounded-lg px-2.5 leading-snug transition-colors outline-none focus-visible:ring-2 lg:min-h-8 lg:text-[15px]',
									here
										? 'bg-primary/20 text-foreground font-bold'
										: 'text-foreground/75 hover:bg-foreground/8 hover:text-foreground'
								)}>{doc.title}</a
							>
						</li>
					{/each}
				</ul>
			</li>
		{/each}
	</ul>
</nav>
