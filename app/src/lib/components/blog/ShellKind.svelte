<script lang="ts">
	import Box from '@lucide/svelte/icons/box';
	import GitPullRequest from '@lucide/svelte/icons/git-pull-request';
	import Wrench from '@lucide/svelte/icons/wrench';
	import PencilRuler from '@lucide/svelte/icons/pencil-ruler';
	import Heart from '@lucide/svelte/icons/heart';
	import { kindInfo } from '$lib/blog';
	import type { PostKind } from '$lib/types';

	/**
	 * What a post is about, as a small chip: a glyph and a word, tinted with the kind's theme token.
	 * The word is always in the text colour, so it reads in every palette; the tint is a bonus.
	 */
	let {
		kind,
		/** the filter chips say "projects", a row says "project" */
		plural = false,
		/** a filled chip: the picked filter */
		solid = false,
		class: className = ''
	}: { kind: PostKind; plural?: boolean; solid?: boolean; class?: string } = $props();

	const icons = {
		project: Box,
		upstream: GitPullRequest,
		internals: Wrench,
		craft: PencilRuler,
		life: Heart
	};
	const Icon = $derived(icons[kind]);
	const info = $derived(kindInfo[kind]);
</script>

<span class="kind {className}" class:solid style:--kind={info.color}>
	<Icon class="glyph" aria-hidden="true" />{plural ? info.plural : info.label}
</span>

<style>
	.kind {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		border-radius: 999px;
		border: 1px solid color-mix(in oklab, var(--kind) 55%, transparent);
		background: color-mix(in oklab, var(--kind) 16%, transparent);
		padding: 0.1rem 0.5rem 0.1rem 0.4rem;
		font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
		font-size: 11px;
		line-height: 1.5;
		white-space: nowrap;
		color: var(--foreground);
	}
	.kind :global(.glyph) {
		width: 0.8rem;
		height: 0.8rem;
		flex: none;
		/* the token mixed towards the text colour: still its hue, dark (or light) enough to see */
		color: color-mix(in oklab, var(--kind) 65%, var(--foreground));
	}
	.solid {
		border-color: transparent;
		background: var(--foreground);
		color: var(--background);
	}
	.solid :global(.glyph) {
		color: inherit;
	}
</style>
