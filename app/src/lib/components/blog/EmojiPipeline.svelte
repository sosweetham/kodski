<!-- posts load on demand: the styles go out inside the page, not as a stylesheet that lands after it -->
<svelte:options css="injected" />

<script lang="ts">
	/**
	 * Toy copy of the emoji pipeline: the same token rules as rehypeCustomEmoji (mdsvex.config.js) and the
	 * same load-time swap as the post layout, run live on whatever you type.
	 */
	import { onMount } from 'svelte';
	import Dices from '@lucide/svelte/icons/dices';
	import { emojisMap } from '$lib/emojis';

	const names = Object.keys(emojisMap);
	const paths = Object.values(emojisMap);
	const RANDOM = ':$random$:';
	const TOKEN = /(:\$random\$:|:[a-zA-Z0-9_+-]+:)/g;

	let source = $state('hi :earperk: this one is baked in, this one rolls :$random$: and :nope: stays text');
	let rolls = $state<string[]>([]);
	let mounted = $state(false);
	let input = $state<HTMLTextAreaElement>();

	type Part = { kind: 'text' | 'emoji' | 'random' | 'miss'; value: string; index: number };

	const parts = $derived.by(() => {
		let randoms = 0;
		return source
			.split(TOKEN)
			.filter(Boolean)
			.map((value): Part => {
				if (value === RANDOM) return { kind: 'random', value, index: randoms++ };
				if (/^:[a-zA-Z0-9_+-]+:$/.test(value))
					return { kind: value.slice(1, -1) in emojisMap ? 'emoji' : 'miss', value, index: -1 };
				return { kind: 'text', value, index: -1 };
			});
	});
	const randomCount = $derived(parts.filter((p) => p.kind === 'random').length);

	const pick = () => paths[Math.floor(Math.random() * paths.length)];
	const reroll = () => (rolls = Array.from({ length: Math.max(randomCount, 1) * 2 + 4 }, pick));

	onMount(() => {
		mounted = true;
		reroll();
	});
	// new placeholders get a roll too (like a fresh page load)
	$effect(() => {
		if (mounted && randomCount > rolls.length) reroll();
	});

	const insert = (name: string) => {
		const token = name === '$random$' ? RANDOM : `:${name}:`;
		const el = input;
		if (!el) return (source += ` ${token}`);
		const start = el.selectionStart ?? source.length;
		const end = el.selectionEnd ?? source.length;
		source = source.slice(0, start) + token + source.slice(end);
		requestAnimationFrame(() => el.setSelectionRange(start + token.length, start + token.length));
	};

	const short = (path: string) => path.replace('/emojis/', '');
</script>

<figure class="not-prose @container bg-card text-card-foreground my-6 overflow-hidden rounded-lg border p-3 sm:p-4">
	<label class="text-muted-foreground mb-1 block font-mono text-xs" for="emoji-src">post.svx</label>
	<textarea
		id="emoji-src"
		bind:this={input}
		bind:value={source}
		rows="3"
		spellcheck="false"
		class="field bg-muted/60 focus-visible:ring-ring w-full resize-none rounded-md border p-2 font-mono text-sm outline-none focus-visible:ring-2"
	></textarea>

	<ol class="mt-3 grid gap-2 @xl:grid-cols-3">
		<!-- 1: tokens -->
		<li class="stage">
			<span class="step">1 · find <code>:name:</code></span>
			<div class="font-mono text-xs leading-relaxed break-words">
				{#each parts as part, i (i)}
					{#if part.kind === 'text'}<span class="text-muted-foreground">{part.value}</span
						>{:else if part.kind === 'miss'}<span class="text-destructive line-through">{part.value}</span
						>{:else}<mark class="bg-primary/20 text-foreground rounded px-0.5">{part.value}</mark>{/if}
				{/each}
			</div>
		</li>
		<!-- 2: build output -->
		<li class="stage">
			<span class="step">2 · build → html</span>
			<div class="font-mono text-xs leading-relaxed break-all">
				{#each parts as part, i (i)}
					{#if part.kind === 'emoji'}<span class="text-link"
							>&lt;img src="{short(emojisMap[part.value.slice(1, -1)])}"&gt;</span
						>{:else if part.kind === 'random'}<span class="text-tertiary"
							>&lt;span class="random-emoji"&gt;</span
						>{:else}<span class="text-muted-foreground">{part.value}</span>{/if}
				{/each}
			</div>
		</li>
		<!-- 3: in the browser -->
		<li class="stage">
			<span class="step">3 · page load</span>
			<div class="text-sm leading-loose">
				{#each parts as part, i (i)}
					{#if part.kind === 'emoji'}<img
							class="emoji"
							src={emojisMap[part.value.slice(1, -1)]}
							alt=""
							loading="lazy"
						/>{:else if part.kind === 'random'}{#if mounted && rolls[part.index]}{#key rolls[part.index]}<img
									class="emoji pop"
									src={rolls[part.index]}
									alt=""
								/>{/key}{:else}<span class="emoji placeholder"></span>{/if}{:else}{part.value}{/if}
				{/each}
			</div>
		</li>
	</ol>

	<div class="mt-3 flex items-center gap-2">
		<button
			type="button"
			class="bg-primary text-primary-foreground inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-bold"
			onclick={reroll}
		>
			<Dices class="size-4" /> reroll
		</button>
		<span class="text-muted-foreground font-mono text-xs">step 1 + 2 = build · step 3 = every load</span>
	</div>

	<!-- the wall -->
	<details class="group mt-3" open>
		<summary
			class="text-muted-foreground hover:text-foreground flex min-h-10 cursor-pointer items-center font-mono text-xs select-none"
		>
			the wall · {names.length} + 1 · tap to add
		</summary>
		<div class="grid grid-cols-[repeat(auto-fill,minmax(2.5rem,1fr))] gap-1">
			<button
				type="button"
				class="wall-btn border-tertiary text-tertiary border border-dashed font-mono text-lg font-bold"
				title={RANDOM}
				onclick={() => insert('$random$')}>?</button
			>
			{#each names as name (name)}
				<button type="button" class="wall-btn" title=":{name}:" onclick={() => insert(name)}>
					<img src={emojisMap[name]} alt="" title=":{name}:" loading="lazy" class="size-8 object-contain" />
				</button>
			{/each}
		</div>
	</details>
</figure>

<style>
	.field {
		field-sizing: content;
		min-height: 3.5rem;
	}
	.stage {
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
		min-width: 0;
		border-radius: calc(var(--radius) - 2px);
		border: 1px solid var(--border);
		padding: 0.5rem 0.625rem;
		position: relative;
	}
	.step {
		font-family: var(--font-mono, ui-monospace, monospace);
		font-size: 0.75rem;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: var(--muted-foreground);
	}
	.step code {
		text-transform: none;
	}
	.emoji {
		display: inline-block;
		width: 1.75em;
		aspect-ratio: 1;
		margin: 0 0.2em;
		vertical-align: middle;
		object-fit: contain;
	}
	.placeholder {
		border: 1px dashed var(--tertiary);
		border-radius: 4px;
	}
	.pop {
		animation: pop 350ms cubic-bezier(0.3, 1.6, 0.5, 1);
	}
	@keyframes pop {
		from {
			transform: scale(0.3) rotate(-20deg);
			opacity: 0;
		}
	}
	.wall-btn {
		display: grid;
		place-items: center;
		height: 2.75rem;
		border-radius: calc(var(--radius) - 4px);
		transition:
			transform 150ms,
			background-color 150ms;
		&:hover {
			background: var(--accent);
			transform: scale(1.15) rotate(-4deg);
		}
	}
	/* arrows between stages */
	@container (min-width: 36rem) {
		.stage + .stage::before {
			content: '→';
			position: absolute;
			left: -0.55rem;
			top: 50%;
			transform: translateY(-50%);
			color: var(--link);
			background: var(--card);
			font-size: 12px;
			line-height: 1;
		}
	}
	@container (max-width: 35.99rem) {
		.stage + .stage::before {
			content: '↓';
			position: absolute;
			top: -0.55rem;
			left: 50%;
			transform: translateX(-50%);
			color: var(--link);
			background: var(--card);
			font-size: 12px;
			line-height: 1;
			padding: 0 2px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.pop {
			animation: none;
		}
		.wall-btn:hover {
			transform: none;
		}
	}
</style>
