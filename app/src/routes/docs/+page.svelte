<script lang="ts">
	import PageHeader from '$lib/components/PageHeader.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { docsHref } from '$lib/docs';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';

	let { data } = $props();
</script>

<Seo
	title="Docs"
	description="How to install and use the things I publish. First up: System Components, native UI for Tauri apps."
	image={data.projects[0]?.image.src}
	imageAlt={data.projects[0]?.image.alt}
	data={{ '@type': 'CollectionPage', name: 'Docs' }}
/>

<PageHeader title="Docs">
	How to use the things I publish. There's one project here so far, and the others get theirs as I
	write them.
</PageHeader>

<div class="grid gap-6">
	{#each data.projects as project (project.slug)}
		<article class="bg-card text-card-foreground overflow-hidden rounded-xl border md:flex">
			<a
				href={docsHref(project.slug)}
				tabindex="-1"
				aria-hidden="true"
				class="block shrink-0 md:w-2/5"
			>
				<img src={project.image.src} alt="" class="aspect-[1200/630] size-full object-cover" />
			</a>
			<div class="min-w-0 flex-1 p-5 sm:p-6">
				<h2 class="text-2xl leading-tight font-bold">
					<img
						src="/icons/{project.icon}-Light.svg"
						alt=""
						class="mr-1 inline size-6 dark:hidden"
					/>
					<img src="/icons/{project.icon}-Dark.svg" alt="" class="mr-1 hidden size-6 dark:inline" />
					{project.name}
					<span class="text-muted-foreground ml-1 font-mono text-sm font-normal"
						>{project.version}</span
					>
				</h2>
				<p class="text-muted-foreground mt-2">{project.line}</p>
				<ul class="mt-4 flex flex-wrap gap-2">
					{#each project.pages.filter((page) => page.slug) as page (page.slug)}
						<li>
							<a
								href={docsHref(project.slug, page.slug)}
								class="bg-foreground/8 hover:bg-primary/20 focus-visible:ring-ring inline-flex min-h-10 items-center rounded-full px-3.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 sm:min-h-9"
								>{page.title}</a
							>
						</li>
					{/each}
				</ul>
				<a
					href={docsHref(project.slug)}
					class="bg-primary text-primary-foreground focus-visible:ring-ring mt-5 inline-flex h-11 items-center gap-2 rounded-full px-5 font-bold transition-transform outline-none hover:scale-105 focus-visible:ring-2 motion-reduce:transition-none"
				>
					Read the docs <ArrowRight class="size-4" aria-hidden="true" />
				</a>
			</div>
		</article>
	{/each}
</div>
