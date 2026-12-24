<script lang="ts">
	import { mode, toggleMode } from 'mode-watcher';
	import Sun from '@lucide/svelte/icons/sun';
	import Moon from '@lucide/svelte/icons/moon';

	/** `decorative`: only the picture of the switch, for inside a control that does the toggling itself */
	let { decorative = false }: { decorative?: boolean } = $props();

	const dark = $derived(mode.current === 'dark');
	const track =
		'border-border bg-muted relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors';
</script>

{#snippet knob()}
	<span
		class="bg-background text-foreground absolute left-0.5 flex size-6 items-center justify-center rounded-full shadow transition-transform duration-200"
		class:translate-x-5={dark}
	>
		{#if dark}<Moon class="size-3.5" />{:else}<Sun class="size-3.5" />{/if}
	</span>
{/snippet}

{#if decorative}
	<span class={track} aria-hidden="true">{@render knob()}</span>
{:else}
	<!-- 28px tall to look at, 44px to hit: the ::after pads it out -->
	<button
		type="button"
		role="switch"
		aria-checked={dark}
		aria-label="Dark mode"
		onclick={toggleMode}
		class="{track} focus-visible:ring-ring outline-none after:absolute after:-inset-x-1 after:-inset-y-2 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
	>
		{@render knob()}
	</button>
{/if}
