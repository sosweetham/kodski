<script lang="ts">
	import Stylish from '$lib/components/Stylish.svelte';
	import JourneyTeaser from '$lib/components/journey/JourneyTeaser.svelte';
	import Tech from '$lib/components/ThreeD/Tech/Tech.svelte';
	import GhSkyLine from '$lib/components/ThreeD/GHSkyLine/GHSkyLine.svelte';
	import HeroGlobe from '$lib/components/AsciiGlobe/HeroGlobe.svelte';
	import { footer } from '$lib/stores/footer.svelte';
	import { mode } from 'mode-watcher';
	import anime from 'animejs';
	import { onMount, tick } from 'svelte';

	let { data } = $props();

	/** icon variant suffix: the old site used the "-Light" icons in light mode */
	const v = $derived(mode.current === 'dark' ? 'Dark' : 'Light');
	const otherStuff = $derived([
		`AlpineJS-${v}`,
		`Arduino`,
		`Astro`,
		`AutoCAD-${v}`,
		`AWS-${v}`,
		`Azure-${v}`,
		`Babel`,
		`Bash-${v}`,
		`Blender-${v}`,
		`Bootstrap`,
		`C`,
		`Cloudflare-${v}`,
		`CMake-${v}`,
		`CodePen-${v}`,
		`CS`,
		`CSS`,
		`D3-${v}`,
		`Discord`,
		`DiscordBots`,
		`Django`,
		`Docker`,
		`Electron`,
		`ExpressJS-${v}`,
		`FastAPI`,
		`Fediverse-${v}`,
		`Figma-${v}`,
		`Flask-${v}`,
		`Git`,
		`Github-${v}`,
		`GithubActions-${v}`,
		`GitLab-${v}`,
		`Godot-${v}`,
		`Grafana-${v}`,
		`GraphQL-${v}`,
		`Heroku`,
		`HTML`,
		`Illustrator`,
		`JavaScript`,
		`Kafka`,
		`Kubernetes`,
		`LaTeX-${v}`,
		`Linux-${v}`,
		`Lua-${v}`,
		`Markdown-${v}`,
		`MaterialUI-${v}`,
		`Matlab-${v}`,
		`MongoDB`,
		`MySQL-${v}`,
		`NeoVim-${v}`,
		`Netlify-${v}`,
		`NextJS-${v}`,
		`Nginx`,
		`NodeJS-${v}`,
		`Photoshop`,
		`PostgreSQL-${v}`,
		`Postman`,
		`Powershell-${v}`,
		`Premiere`,
		`Prisma`,
		`Prometheus`,
		`Python-${v}`,
		`RabbitMQ-${v}`,
		`RaspberryPi-${v}`,
		`React-${v}`,
		`Redis-${v}`,
		`Redux`,
		`Remix-${v}`,
		`Replit-${v}`,
		`Sass`,
		`Sequelize-${v}`,
		`SQLite`,
		`StyledComponents`,
		`Supabase-${v}`,
		`Svelte`,
		`SVG-${v}`,
		`TailwindCSS-${v}`,
		`ThreeJS-${v}`,
		`TypeScript`,
		`Vercel-${v}`,
		`VIM-${v}`,
		`Vite-${v}`,
		`VSCode-${v}`,
		`VueJS-${v}`,
		`Webpack-${v}`
	]);
	const picks = $derived(data.picks);

	// Tech and Langs halves of the second screen
	const half =
		'flex min-h-[calc(100dvh-6rem)] w-full snap-start flex-col justify-center pt-4 pb-16 lg:block lg:min-h-0 lg:w-1/2 lg:snap-align-none lg:p-0';
	const halfTitle = 'flex flex-wrap justify-center gap-x-2 text-center lg:justify-start';
	/** two logos a row on phones (three when the screen is short), three from tablet up */
	const logo = 'w-1/2 [@media(max-height:739px)]:w-1/3 sm:w-1/3 sm:max-lg:max-w-[min(33.333%,34dvh)]';

	let iconsContainer = $state<HTMLDivElement>();
	let iconsTitle = $state<HTMLDivElement>();
	let scrollContainer = $state<HTMLDivElement>();
	let showScrollIndicator = $state(true);

	let handleResize = () => {};
	let lastScrollTop = 0;
	const handleScroll = () => {
		if (!scrollContainer) return;
		const { scrollTop, scrollHeight, clientHeight } = scrollContainer;
		const atEnd = scrollTop + clientHeight >= scrollHeight - 10;
		showScrollIndicator = !atEnd;

		// Footer: show when near bottom (150px threshold), hide as soon as user scrolls up
		const nearBottom = scrollTop + clientHeight >= scrollHeight - 150;
		const scrollingUp = scrollTop < lastScrollTop;
		lastScrollTop = scrollTop;
		footer.visible = !(scrollingUp || !nearBottom);
	};
	let createGrid = () => {};
	let handleTileClick = (index: number, tile: HTMLDivElement) => {};

	const createTile = (index: number) => {
		const tile = document.createElement('div');
		tile.classList.add('stagger-tile');
		tile.onclick = () => handleTileClick(index, tile);
		// the last row can have spare tiles: they stay empty
		if (otherStuff[index]) {
			tile.style.setProperty('background-image', `url(/icons/${otherStuff[index]}.svg)`);
		}
		return tile;
	};

	// rebuild the icon grid when light/dark changes (icons have -Light / -Dark variants)
	$effect(() => {
		void otherStuff;
		createGrid();
	});

	const createTiles = (quantity: number) => {
		Array.from(Array(quantity)).map((_, index) => {
			iconsContainer?.appendChild(createTile(index));
		});
	};

	onMount(() => {
		footer.visible = false;
		let columns = 0;
		let rows = 0;
		let count = -1;
		handleTileClick = (index: number, tile: HTMLDivElement) => {
			const grid = [columns, rows];
			count += 1;
			anime({
				targets: '.stagger-tile',
				keyframes: [
					{
						translateX: anime.stagger('-1px', { grid: grid, from: index, axis: 'x' }),
						translateY: anime.stagger('-1px', { grid: grid, from: index, axis: 'y' }),
						duration: 100
					},
					{
						translateX: anime.stagger('2px', { grid: grid, from: index, axis: 'x' }),
						translateY: anime.stagger('2px', { grid: grid, from: index, axis: 'y' }),
						scale: anime.stagger([1.1, 1], { grid: grid, from: index }),
						duration: 225
					},
					{
						translateX: 0,
						translateY: 0,
						scale: 1,
						duration: 1200
					}
				],
				delay: anime.stagger(80, { grid: grid, from: index })
			});
		};
		createGrid = () => {
			if (!iconsContainer) return;
			iconsContainer.innerHTML = '';
			const minTiles = otherStuff.length;
			const icoWidth = iconsContainer.offsetWidth || iconsContainer.parentElement?.clientWidth || 800;
			// biggest tile (100px down to 40px, 28px on short phones) that lets the whole wall fit on one screen under its heading
			const room = (scrollContainer?.clientHeight ?? 700) - (iconsTitle?.offsetHeight ?? 60) - 88;
			const floor = room < 480 ? 28 : 40;
			let size = 100;
			do {
				columns = Math.max(1, Math.floor(icoWidth / size));
				rows = Math.ceil(minTiles / columns);
				size -= 2;
			} while (rows * (size + 2) > room && size >= floor);
			iconsContainer.style.setProperty('--columns', `${columns}`);
			iconsContainer.style.setProperty('--rows', `${rows}`);
			iconsContainer.style.setProperty('--tile', `${Math.min(size + 2, icoWidth / columns)}px`);
			createTiles(columns * rows);
		};
		handleResize = () => {
			createGrid();
		};
		createGrid();
		tick().then(handleScroll);
		return () => {
			footer.visible = true;
		};
	});
</script>

<div
	bind:this={scrollContainer}
	onscroll={handleScroll}
	class="container mx-auto snap-y snap-mandatory overflow-y-auto overflow-x-hidden hide-scrollbar scroll-smooth"
	style="height: calc(100dvh - 6rem)"
>
	<section class="hero relative isolate min-h-[calc(100dvh-6rem)] flex flex-col justify-center pt-4 pb-16 lg:pb-14 snap-start">
		<HeroGlobe />
		<div class="lg:flex items-center">
			<div class="w-full lg:w-1/2">
				<h1 class="gotham-ultra hero-title">
					Hi
					<img
						src={`/emojis/${picks.hi}`}
						alt="Hi! banner"
						loading="lazy"
						class="inline aspect-square h-[0.85em] align-baseline"
					/>
				</h1>
				<h1 class="whitespace-nowrap">
					<span class="gotham-ultra hero-title mr-[0.15em]">I'm </span>
					<Stylish class="gotham-ultra hero-title" banner={`/images/pfps/${picks.pfp}`}>Ham!</Stylish>
				</h1>
				<div class="relative mt-2 text-xl text-balance sm:text-2xl">
					<span>I am a </span>
					<Stylish banner="/images/dev.gif">Platform & Backend Engineer</Stylish>
					<span>and</span>
					<Stylish banner="/images/pfps/real-giga-chad.gif">founder</Stylish>
					<span
						>based in
						<Stylish banner="/images/auto.gif">India</Stylish>, also in the</span
					>
					<Stylish banner="/images/technology_memes/technology.gif">Tauri working group.</Stylish>
				</div>
				<div class="prose hero-code text-inherit">
					<data.content />
				</div>
			</div>
			<div class="lg:w-1/2 h-full hidden lg:flex justify-center flex-col gap-4">
				<!-- the skyline is a square: on short screens it is capped by height so its label stays on screen -->
				<div class="mx-auto w-full max-w-[calc(100dvh-15rem)]"><GhSkyLine /></div>
				<h2 class="h1 text-center w-full">
					GitHub SkyLine
				</h2>
			</div>
		</div>
	</section>
	<!-- below lg Tech and Langs are one snap screen each; from lg they share one -->
	<section class="contents lg:flex lg:min-h-[calc(100dvh-6rem)] lg:snap-start lg:items-center lg:gap-16 lg:py-16">
		<div class={half}>
			<div class={halfTitle}>
				<Stylish
					class="gotham-ultra text-4xl sm:text-5xl"
					banner={`/images/technology_memes/${picks.tech}`}
				>
					Tech
				</Stylish>
				<span class="gotham-ultra text-4xl sm:text-5xl"> I Like to Use...</span>
			</div>
			<div class="relative mt-4 flex flex-wrap justify-center sm:mt-8">
				<Tech class={logo} model="/models/svelteLogo.glb" />
				<Tech class={logo} model="/models/tauriLogo.glb" />
				<Tech class={logo} model="/models/godotLogo.glb" />
				<Tech class={logo} model="/models/blenderLogo.glb" />
				<Tech class={logo} model="/models/magicaVoxel.glb" />
				<Tech
					class={logo}
					model="/models/asepriteLogo.glb"
					clickModel="/models/asepriteLogoPat.glb"
					hoverModel="/models/asepriteLogoBlush.glb"
				/>
			</div>
		</div>
		<div class={half}>
			<div class={halfTitle}>
				<Stylish
					class="gotham-ultra text-4xl sm:text-5xl"
					banner={`/images/programming_memes/${picks.langs}`}
				>
					Langs
				</Stylish>
				<span class="gotham-ultra text-4xl sm:text-5xl"> I Like to Use...</span>
			</div>
			<div class="relative mt-4 flex flex-wrap justify-center sm:mt-8">
				<Tech class={logo} model="/models/rustLogo.glb" />
				<Tech class={logo} model="/models/TSLogo.glb" />
				<Tech class={logo} model="/models/goLogo.glb" />
				<Tech class={logo} model="/models/swiftLogo.glb" />
				<Tech class={logo} model="/models/PythonLogo.glb" />
				<Tech class={logo} model="/models/CLogo.glb" />
			</div>
		</div>
	</section>
	<JourneyTeaser />
	<section class="min-h-[calc(100dvh-6rem)] w-full snap-start flex flex-col justify-center py-4 lg:py-8">
		<div class="flex flex-col justify-center items-center w-full">
			<div bind:this={iconsTitle} class="flex gap-x-2 justify-center w-full flex-wrap text-center">
				<span class="gotham-ultra text-4xl sm:text-5xl">Some other </span>
				<Stylish
					class="gotham-ultra text-4xl sm:text-5xl"
					banner={`/images/programming_memes/${picks.things}`}
				>
					Things
				</Stylish>
				<span class="gotham-ultra text-4xl sm:text-5xl"> I have used... </span>
			</div>
			<div class="relative mt-4 w-full custom-stagger sm:mt-6" bind:this={iconsContainer}></div>
		</div>
	</section>
</div>

{#if showScrollIndicator}
	<div
		class="scroll-hint glass text-muted-foreground pointer-events-none fixed bottom-3 left-1/2 z-30 flex items-center gap-1.5 rounded-full py-1.5 pr-2.5 pl-3.5"
		aria-hidden="true"
	>
		<span class="text-xs font-medium">Scroll for more</span>
		<svg class="arrow" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
			<path d="M12 5v14M19 12l-7 7-7-7" />
		</svg>
	</div>
{/if}

<svelte:window onresize={() => handleResize()} />

<style>
	/* "I'm Ham!" stays on one line down to 320px wide, and shrinks a little on short laptop screens */
	:global(.hero-title) {
		font-size: clamp(3.25rem, min(17.5vw, 10.5dvh), 6rem);
		line-height: 1;
		font-weight: 700;
	}
	/* the code intro: tight on phones so the hero is one screen */
	.hero-code :global(p) {
		margin-top: 1rem !important;
		margin-bottom: 0.5rem;
	}
	.hero-code :global(pre) {
		margin-block: 0;
	}
	@media (max-width: 639px) {
		.hero-code :global(pre code) {
			font-size: 0.75rem;
			line-height: 1.6;
		}
	}
	/* phones with the browser toolbars showing: tighter code, less room for the scroll pill */
	@media (max-width: 639px) and (max-height: 760px) {
		.hero {
			padding-bottom: 3rem;
		}
		.hero-code :global(p) {
			margin-top: 0.5rem !important;
		}
		.hero-code :global(pre) {
			padding: 0.5rem 0.75rem;
		}
		.hero-code :global(pre),
		.hero-code :global(pre code) {
			font-size: 0.6875rem;
			line-height: 1.3;
		}
	}
	/* really short ones: the heading and the one-liner are the hero */
	@media (max-width: 639px) and (max-height: 620px) {
		.hero-code {
			display: none;
		}
	}

	.scroll-hint {
		translate: -50% 0;
	}
	.scroll-hint .arrow {
		animation: nudge 1.4s ease-in-out infinite;
	}
	@keyframes nudge {
		50% {
			transform: translateY(3px);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.scroll-hint .arrow {
			animation: none;
		}
	}

	.custom-stagger {
		display: grid;
		grid-template-columns: repeat(var(--columns), var(--tile, 1fr));
		justify-content: center;
	}

	:global(.stagger-tile) {
		width: calc(100% - 5px);
		height: calc(var(--tile, 95px) - 5px);
		margin-top: 5px;
		background-size: contain;
		background-repeat: no-repeat;
		background-position: center;
	}
</style>
