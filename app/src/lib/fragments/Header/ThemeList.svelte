<script lang="ts">
	// Inline palette list for the mobile sheet (the desktop nav uses a dropdown).
	import { themes } from '$lib/config';
	import { theme, setTheme } from '$lib/stores/theme.svelte';
	import { cn } from '$lib/utils';
</script>

<div class="grid grid-cols-2 gap-1.5" role="radiogroup" aria-label="Theme">
	{#each themes as t (t.type)}
		<button
			type="button"
			role="radio"
			aria-checked={theme.current === t.type}
			onclick={() => setTheme(t.type)}
			class={cn(
				'flex min-h-10 items-center gap-2 rounded-lg px-2 text-left text-sm transition-colors',
				theme.current === t.type
					? 'bg-primary text-primary-foreground'
					: 'hover:bg-accent hover:text-accent-foreground'
			)}
		>
			<span>{t.icon}</span>
			<!-- two words wrap ("Gold Nouveau") instead of being cut short -->
			<span class="min-w-0 leading-tight">{t.name}</span>
		</button>
	{/each}
</div>
