<script lang="ts">
	import { mode, toggleMode } from 'mode-watcher';
	import Sun from '@lucide/svelte/icons/sun';
	import Moon from '@lucide/svelte/icons/moon';

	const dark = $derived(mode.current === 'dark');
</script>

<button
	type="button"
	role="switch"
	aria-checked={dark}
	aria-label="Dark mode"
	onclick={toggleMode}
	class="border-border bg-muted focus-visible:ring-ring relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors outline-none after:absolute after:-inset-x-1 after:-inset-y-2 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
>
	<span
		class="bg-background text-foreground absolute left-0.5 flex size-6 items-center justify-center rounded-full shadow transition-transform duration-200"
		class:translate-x-5={dark}
	>
		{#if dark}<Moon class="size-3.5" />{:else}<Sun class="size-3.5" />{/if}
	</span>
</button>
