<script lang="ts">
	import { tick } from 'svelte';
	import { cn } from '$lib/utils';

	/** Builds a table of contents from the headings inside `target` (re-crawls when `key` changes). */
	let {
		target,
		key = '',
		selector = 'h2, h3, h4, h5, h6',
		class: className = ''
	}: { target?: HTMLElement; key?: unknown; selector?: string; class?: string } = $props();

	type Entry = { id: string; text: string; level: number };
	let entries = $state<Entry[]>([]);
	let active = $state('');
	/** while a clicked entry scrolls into place the observer must not move the highlight */
	let pinnedUntil = 0;

	const slugify = (s: string) =>
		s
			.toLowerCase()
			.trim()
			.replace(/[^\w\s-]/g, '')
			.replace(/\s+/g, '-');

	$effect(() => {
		void key;
		const root = target;
		if (!root) return;
		let observer: IntersectionObserver | undefined;
		let cancelled = false;
		tick().then(() => {
			if (cancelled) return;
			const headings = [...root.querySelectorAll<HTMLElement>(selector)];
			const used = new Set<string>();
			entries = headings.map((h) => {
				let id = h.id || slugify(h.textContent ?? '') || 'section';
				while (used.has(id)) id += '-';
				used.add(id);
				h.id = id;
				return { id, text: h.textContent?.trim() ?? '', level: Number(h.tagName[1]) };
			});
			observer = new IntersectionObserver(
				(items) => {
					const visible = items.filter((i) => i.isIntersecting);
					if (visible.length && Date.now() > pinnedUntil) active = visible[0].target.id;
				},
				{ root: document.getElementById('page'), rootMargin: '0px 0px -70% 0px' }
			);
			headings.forEach((h) => observer?.observe(h));
		});
		return () => {
			cancelled = true;
			observer?.disconnect();
		};
	});

	const minLevel = $derived(Math.min(...entries.map((e) => e.level)));
</script>

{#if entries.length}
	<nav class={cn('bg-card rounded-xl border p-4', className)} aria-label="Table of contents">
		<p class="mb-3 font-bold">Table of Contents</p>
		<ul class="space-y-1">
			{#each entries as entry (entry.id)}
				<li style:padding-left="{(entry.level - minLevel) * 0.75}rem">
					<a
						href="#{entry.id}"
						class={cn(
							'block rounded-md px-2 py-1 transition-colors',
							active === entry.id
								? 'bg-primary/15 text-foreground'
								: 'text-muted-foreground hover:text-foreground'
						)}
						onclick={(e) => {
							e.preventDefault();
							document.getElementById(entry.id)?.scrollIntoView({ behavior: 'smooth' });
							active = entry.id;
							pinnedUntil = Date.now() + 900;
							history.replaceState(history.state, '', `#${entry.id}`);
						}}>{entry.text}</a
					>
				</li>
			{/each}
		</ul>
	</nav>
{/if}
