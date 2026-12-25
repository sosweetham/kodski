<script lang="ts">
	import { page } from '$app/state';
	import { DropdownMenu as MenuPrimitive } from 'bits-ui';
	import { mode, toggleMode } from 'mode-watcher';
	import NavPets from '$lib/components/pets/NavPets.svelte';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
	import * as Sheet from '$lib/components/ui/sheet';
	import { themes } from '$lib/config';
	import { theme, setTheme } from '$lib/stores/theme.svelte';
	import { cn } from '$lib/utils';
	import MenuIcon from '@lucide/svelte/icons/menu';
	import Palette from '@lucide/svelte/icons/palette';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import ModeSwitch from './ModeSwitch.svelte';
	import ThemeList from './ThemeList.svelte';

	const links = [
		{ href: '/', label: 'Home', emoji: '🏡' },
		{ href: '/showcase', label: 'Showcase', emoji: '✨' },
		{ href: '/achievements', label: 'Achievements', emoji: '🏆' },
		{ href: '/publications', label: 'Publications', emoji: '📄' }
	];
	/** the four that sit on the right, beside the theme menu: the whole story, who I am, what I write and how to reach me */
	const journey = { href: '/journey', label: 'Journey', emoji: '📈' };
	const about = { href: '/about', label: 'About', emoji: '🎨' };
	const blog = { href: '/blog', label: 'Blog', emoji: '📜' };
	const contact = { href: '/contact', label: 'Contact', emoji: '💌' };

	let sheetOpen = $state(false);
	let themeOpen = $state(false);

	const isActive = (href: string) =>
		href === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(href);

	const pill = (href: string) =>
		cn(
			// the ::after pads the 32px pill out to a 44px tap target without making the bar taller
			'focus-visible:ring-ring relative inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-sm transition-colors outline-none after:absolute after:-inset-x-0.5 after:-inset-y-1.5 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent',
			isActive(href)
				? 'border-transparent bg-primary text-primary-foreground'
				: 'border-foreground/20 bg-foreground/5 hover:bg-foreground/10'
		);
	/** eight pills plus the theme menu only fit on one row below 1120px when they are a bit smaller; below 768px the bar is the menu button */
	const tight = 'max-[1119px]:px-2.5 max-[1119px]:text-[13px] max-lg:px-2 max-lg:text-xs';
</script>

<nav class="glass nav fixed top-7 z-40 container mx-auto rounded-xl p-2">
	<div class="pet-space absolute">
		<NavPets />
	</div>

	<!-- phone and small tablet: hamburger + sheet -->
	<Sheet.Root bind:open={sheetOpen}>
		<!-- a link under the button: until the scripts run (or if they never do) it opens #menu below -->
		<Sheet.Trigger>
			{#snippet child({ props })}
				<a
					{...props}
					href="#menu"
					role="button"
					aria-label="Open menu"
					class="focus-visible:ring-ring flex size-full items-center justify-center rounded-lg outline-none focus-visible:ring-2 md:hidden"
					onclick={(event) => {
						event.preventDefault();
						(props.onclick as ((e: MouseEvent) => void) | undefined)?.(event);
					}}
				>
					<MenuIcon class="size-5" />
				</a>
			{/snippet}
		</Sheet.Trigger>
		<!-- short phones: the sheet scrolls, so the palettes at its bottom stay in reach -->
		<Sheet.Content
			side="left"
			class="gap-0 overflow-y-auto overscroll-contain p-4 data-[side=left]:w-[min(19rem,calc(100vw-2.5rem))]"
		>
			<Sheet.Header class="items-center p-0 pt-4">
				<Sheet.Title class="gotham-ultra text-2xl">
					<a
						href="/"
						class="inline-flex min-h-10 items-center px-2"
						onclick={() => (sheetOpen = false)}>Kodski</a
					>
				</Sheet.Title>
			</Sheet.Header>
			<div class="mt-8 mb-4 flex flex-col items-stretch gap-2">
				{#each [...links, journey, about, blog, contact] as link (link.href)}
					<a
						href={link.href}
						class={cn(pill(link.href), 'h-11 justify-center text-base')}
						onclick={() => (sheetOpen = false)}
					>
						<span>{link.emoji}</span>{link.label}
					</a>
				{/each}
			</div>
			<div class="mt-auto space-y-3 border-t pt-4">
				<div class="flex items-center justify-between">
					<span class="text-sm font-semibold">Dark mode</span>
					<ModeSwitch />
				</div>
				<ThemeList />
			</div>
		</Sheet.Content>
	</Sheet.Root>

	<!-- the same links with no script at all: plain HTML that CSS shows while the address ends in #menu -->
	<div id="menu" class="plain-menu bg-popover text-popover-foreground rounded-xl border p-3 shadow-lg">
		{#each [...links, journey, about, blog, contact] as link (link.href)}
			<a href={link.href} class={cn(pill(link.href), 'h-11 px-4 text-base')}>
				<span>{link.emoji}</span>{link.label}
			</a>
		{/each}
		<a href="#page" class={cn(pill('#'), 'h-11 px-4 text-base')} aria-label="Close menu">✕</a>
	</div>

	<!-- tablet / desktop -->
	<div class="hidden w-full items-center justify-between gap-2 md:flex min-[1120px]:gap-4">
		<div class="flex flex-wrap gap-1.5 min-[1120px]:gap-4">
			{#each links as link (link.href)}
				<a href={link.href} class={cn(pill(link.href), tight)}>{link.label}</a>
			{/each}
		</div>
		<div class="flex items-center gap-1.5 min-[1120px]:gap-4">
			<DropdownMenu.Root bind:open={themeOpen}>
				<DropdownMenu.Trigger
					class="hover:bg-primary/15 data-open:bg-primary/15 focus-visible:ring-ring relative inline-flex h-9 items-center gap-2 rounded-full px-3 text-base transition-colors outline-none after:absolute after:-inset-y-1 after:inset-x-0 focus-visible:ring-2"
				>
					<Palette class="size-[1.1em]" />
					<span class="hidden min-[1120px]:inline">Theme</span>
					<ChevronDown class="size-4 opacity-50" />
				</DropdownMenu.Trigger>
				<!-- Tab leaves a menu: close it, so focus never sits outside an open one -->
				<DropdownMenu.Content
					align="end"
					class="w-60 p-2"
					onkeydown={(e) => {
						if (e.key === 'Tab') themeOpen = false;
					}}
				>
					<!-- a menu item like the palettes under it, so the arrow keys reach it too -->
					<MenuPrimitive.CheckboxItem
						checked={mode.current === 'dark'}
						onCheckedChange={toggleMode}
						closeOnSelect={false}
						class="focus:bg-accent focus:text-accent-foreground flex cursor-default items-center justify-between rounded-md px-1.5 py-1 text-sm font-semibold outline-hidden select-none"
					>
						Dark mode
						<ModeSwitch decorative />
					</MenuPrimitive.CheckboxItem>
					<DropdownMenu.Separator class="my-2" />
					<DropdownMenu.RadioGroup value={theme.current} onValueChange={setTheme}>
						{#each themes as t (t.type)}
							<DropdownMenu.RadioItem value={t.type} class="gap-3 py-1.5">
								<span>{t.icon}</span>{t.name}
							</DropdownMenu.RadioItem>
						{/each}
					</DropdownMenu.RadioGroup>
				</DropdownMenu.Content>
			</DropdownMenu.Root>
			{#each [journey, about, blog, contact] as link (link.href)}
				<a href={link.href} class={cn(pill(link.href), tight)}>
					<span class="hidden min-[1120px]:inline">{link.emoji}</span>{link.label}
				</a>
			{/each}
		</div>
	</div>
</nav>

<style>
	.nav {
		left: 16px;
		width: 48px;
		height: 48px;
		padding: 0;
		transition: width 500ms cubic-bezier(0.4, 0, 0.2, 1);
	}
	.pet-space {
		top: 8px;
		left: 8px;
		width: calc(100% - 16px);
		transform: translate(0, -135%);
	}
	/* hangs under the button, as wide as the screen minus the 16px margins (the nav's blur makes it the
	   containing block, so fixed would not reach the viewport) */
	.plain-menu {
		position: absolute;
		top: calc(100% + 0.75rem);
		left: 0;
		width: calc(100vw - 2rem);
		display: none;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
	.plain-menu:target {
		display: flex;
	}
	@media (min-width: 768px) {
		.plain-menu:target {
			display: none;
		}
		.nav {
			right: 16px;
			width: calc(100% - 32px);
			height: auto;
			padding: 0.5rem;
			display: flex;
		}
	}
</style>
