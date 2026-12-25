<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import Stylish from '$lib/components/Stylish.svelte';
	import JourneyTeaser from '$lib/components/journey/JourneyTeaser.svelte';
	import Tech from '$lib/components/ThreeD/Tech/Tech.svelte';
	import GhSkyLine from '$lib/components/ThreeD/GHSkyLine/GHSkyLine.svelte';
	import HeroGlobe from '$lib/components/AsciiGlobe/HeroGlobe.svelte';
	import { nearViewport } from '$lib/components/ThreeD/near-viewport';
	import { footer } from '$lib/stores/footer.svelte';
	import { wheelPages } from '$lib/wheel-pages';
	import { hero } from './data';
	import { mode } from 'mode-watcher';
	import { onMount, tick } from 'svelte';

	let { data } = $props();

	/** icon variant suffix: the old site used the "-Light" icons in light mode */
	const v = $derived(mode.current === 'dark' ? 'Dark' : 'Light');
	const otherStuff = $derived([
		`AlpineJS-${v}`,
		`AndroidStudio-${v}`,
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
		`Dart-${v}`,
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
		`GoLang`,
		`Godot-${v}`,
		`Grafana-${v}`,
		`GraphQL-${v}`,
		`Heroku`,
		`HTML`,
		`Illustrator`,
		`JavaScript`,
		`Kafka`,
		`Kotlin-${v}`,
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
		`Rust`,
		`Sass`,
		`Sequelize-${v}`,
		`SQLite`,
		`StyledComponents`,
		`Supabase-${v}`,
		`Svelte`,
		`SVG-${v}`,
		`Swift`,
		`TailwindCSS-${v}`,
		`Tauri-${v}`,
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
	/** the icon file names as words, for the hidden list beside the wall */
	const otherNames = $derived(
		otherStuff.map((icon) => icon.replace(/-(Light|Dark)$/, '').replace(/^CS$/, 'C#').replace(/^GoLang$/, 'Go'))
	);

	// the hero line: [bracketed] parts are the gradient words, each with its meme; hyphens do not break ("text-first")
	const heroLine = hero.line
		.replaceAll('-', '\u2011')
		.split(/\[(.+?)\]/)
		.map((text, i) => ({ text, hot: i % 2 === 1, meme: hero.memes[(i - 1) / 2] ?? '' }))
		.filter((part) => part.text);

	// Tech and Langs halves of the second screen
	const half =
		'flex min-h-[calc(100dvh-6rem)] w-full snap-start flex-col justify-center pt-4 pb-16 lg:block lg:min-h-0 lg:w-1/2 lg:snap-align-none lg:p-0';
	const halfTitle = 'flex flex-wrap justify-center gap-x-2 text-center lg:justify-start';
	/** two logos a row on phones (three when the screen is short), three from tablet up */
	const logo = 'w-1/2 [@media(max-height:739px)]:w-1/3 sm:w-1/3 sm:max-lg:max-w-[min(33.333%,34dvh)]';

	let iconsContainer = $state<HTMLDivElement>();
	let iconsTitle = $state<HTMLHeadingElement>();
	/** the icon wall is the last screen: its 84 icons are fetched once it is one screen away, not with the page */
	let iconsNear = $state(false);
	let scrollContainer = $state<HTMLDivElement>();
	let showScrollIndicator = $state(true);
	/** phones: how far the hero's copy has been scrolled off towards the whole globe, 0 to 1 */
	let heroAway = $state(0);

	let handleResize = () => {};
	let lastScrollTop = 0;
	const handleScroll = () => {
		if (!scrollContainer) return;
		const { scrollTop, scrollHeight, clientHeight } = scrollContainer;
		const atEnd = scrollTop + clientHeight >= scrollHeight - 10;
		showScrollIndicator = !atEnd;
		heroAway = Math.min(1, scrollTop / (clientHeight * 0.4));

		// Footer: show when near bottom (150px threshold), hide as soon as user scrolls up
		const nearBottom = scrollTop + clientHeight >= scrollHeight - 150;
		const scrollingUp = scrollTop < lastScrollTop;
		lastScrollTop = scrollTop;
		footer.visible = !(scrollingUp || !nearBottom);
	};
	/**
	 * The page scrolls inside the snap container, which has no focus on a fresh load (or after a click in the
	 * margin), so the scroll keys did nothing. Pressed "on the page", they now turn its screens.
	 */
	const handleKeys = (e: KeyboardEvent) => {
		if (!scrollContainer || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
		const at = document.activeElement;
		// focus is inside the container: the browser scrolls it by itself
		if (at && scrollContainer.contains(at)) return;
		const onPage = !at || at === document.body || at.id === 'page';
		const paging = ['PageDown', 'PageUp', 'Home', 'End'].includes(e.key);
		// on a nav link or button only the paging keys scroll (space and the arrows belong to the control)
		const busy = 'input, textarea, select, [contenteditable], [role="menu"], [role="dialog"]';
		if (!onPage && (!paging || at?.closest(busy))) return;
		const screen = scrollContainer.clientHeight;
		const turn: Record<string, number> = {
			PageDown: screen,
			ArrowDown: screen,
			' ': e.shiftKey ? -screen : screen,
			PageUp: -screen,
			ArrowUp: -screen
		};
		if (e.key === 'Home') scrollContainer.scrollTo({ top: 0 });
		else if (e.key === 'End') scrollContainer.scrollTo({ top: scrollContainer.scrollHeight });
		else if (e.key in turn) scrollContainer.scrollBy({ top: turn[e.key] });
		else return;
		e.preventDefault();
	};
	/**
	 * The ripple of the icon wall. It used to be an anime.js timeline that set every tile's transform from
	 * script on every frame, so its first run (and any busy moment) stuttered. Now the same movement is
	 * sampled once into plain keyframes and handed to the browser, which plays transforms off the main thread.
	 * Each tile leans 1px a column towards the click (100 ms), is pushed 2px a column away and swells (225 ms),
	 * then springs back (1200 ms), every step with anime's default springy easing.
	 */
	const elastic = (t: number) => {
		if (t <= 0 || t >= 1) return Math.min(1, Math.max(0, t));
		const u = -t;
		return 1 + Math.pow(2, 10 * u) * Math.sin(((u - 0.125) * (Math.PI * 2)) / 0.5);
	};
	const RIPPLE_MS = 1525;
	const RIPPLE = (() => {
		const steps: { offset: number; push: number; grow: number }[] = [{ offset: 0, push: 0, grow: 0 }];
		// [start ms, length ms, push from, push to, swell from, swell to]
		const parts = [
			[0, 100, 0, -1, 0, 0],
			[100, 225, -1, 2, 0, 1],
			[325, 1200, 2, 0, 1, 0]
		];
		for (const [start, length, p0, p1, g0, g1] of parts) {
			// a sample every 16 ms while the spring is moving, every 50 ms once it has settled (past 60%)
			for (let t = 16; ; t += t < length * 0.6 ? 16 : 50) {
				const at = Math.min(t, length);
				const e = elastic(at / length);
				steps.push({
					offset: (start + at) / RIPPLE_MS,
					push: p0 + (p1 - p0) * e,
					grow: g0 + (g1 - g0) * e
				});
				if (at === length) break;
			}
		}
		return steps;
	})();
	/** the running ripple, a tile each: a new click replaces it */
	const rippling: (Animation | undefined)[] = [];
	let rippleFrame = 0;
	let createGrid = () => {};
	let handleTileClick = (index: number) => {};

	const createTile = (index: number) => {
		const tile = document.createElement('div');
		tile.classList.add('stagger-tile');
		tile.onclick = () => handleTileClick(index);
		// the last row can have spare tiles: they stay empty
		if (otherStuff[index]) {
			tile.style.setProperty('background-image', `url(/icons/${otherStuff[index]}.svg)`);
		}
		return tile;
	};

	// rebuild the icon grid when light/dark changes (icons have -Light / -Dark variants)
	$effect(() => {
		void otherStuff;
		void iconsNear;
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
		handleTileClick = (index: number) => {
			if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
			const tiles = iconsContainer?.querySelectorAll<HTMLElement>('.stagger-tile');
			if (!tiles?.length || !columns) return;
			const fromX = index % columns;
			const fromY = Math.floor(index / columns);
			const far = Math.max(
				...[0, columns - 1].flatMap((x) => [0, rows - 1].map((y) => Math.hypot(x - fromX, y - fromY)))
			);
			rippling.length = tiles.length;
			// nearest first: a tile only has to be ready by the time the wave reaches it (80 ms a tile away),
			// so the set-up is spread over a few frames, a handful of tiles each, instead of all in the click
			const order = Array.from(tiles, (tile, i) => {
				const dx = (i % columns) - fromX;
				const dy = Math.floor(i / columns) - fromY;
				return { tile, i, dx, dy, dist: Math.hypot(dx, dy) };
			}).sort((a, b) => a.dist - b.dist);
			const began = Number(document.timeline.currentTime ?? performance.now());
			cancelAnimationFrame(rippleFrame);
			let next = 0;
			const batch = () => {
				for (const stop = Math.min(next + 8, order.length); next < stop; next++) {
					const { tile, i, dx, dy, dist } = order[next];
					// the nearest tile swells the most
					const swell = 0.1 * (1 - dist / (far || 1));
					rippling[i]?.cancel();
					const run = tile.animate(
						RIPPLE.map(({ offset, push, grow }) => ({
							offset,
							transform: `translate(${(dx * push).toFixed(2)}px, ${(dy * push).toFixed(2)}px) scale(${(1 + swell * grow).toFixed(4)})`
						})),
						{ duration: RIPPLE_MS }
					);
					// every tile runs off the click's clock, whichever frame it was set up in
					run.startTime = began + 80 * dist;
					rippling[i] = run;
				}
				if (next < order.length) rippleFrame = requestAnimationFrame(batch);
			};
			batch();
		};
		createGrid = () => {
			if (!iconsContainer || !iconsNear) return;
			iconsContainer.innerHTML = '';
			cancelAnimationFrame(rippleFrame);
			rippling.length = 0;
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

<Seo
	description="Soham Jaiswal, or Ham: a platform and backend engineer and founder. Developer tools, identity, VR streaming, and a blog that shows how it all works."
/>

<div
	bind:this={scrollContainer}
	use:wheelPages
	onscroll={handleScroll}
	class="home-scroll snap-y snap-mandatory overflow-y-auto overflow-x-hidden hide-scrollbar motion-safe:scroll-smooth"
	style="height: calc(100dvh - 6rem)"
>
	<!-- screen one: who I am on the left; on the right the globe, half of it past the edge of the page.
	     On phones the copy is on top with the top half of the globe under it, and the page stops once more
	     with the whole globe in the middle of the screen -->
	<section
		class="hero relative isolate min-h-[calc(100dvh-6rem)] w-full snap-start text-left"
		class:away={heroAway >= 1}
		style:--away={heroAway}
	>
		<!-- first in the markup so the hover memes paint over it, last on screen -->
		<div class="hero-globe-box relative"><HeroGlobe /></div>
		<div class="hero-copy">
			<h1 class="gotham-ultra hero-title flex flex-wrap gap-x-[0.28em]">
				<span class="whitespace-nowrap">
					Hi
					<img
						src={`/emojis/${picks.hi}`}
						alt=""
						class="inline aspect-square h-[0.85em] align-baseline"
					/>
				</span>
				<span class="whitespace-nowrap">
					I'm <Stylish banner={`/images/pfps/${picks.pfp}`}>Ham!</Stylish>
				</span>
			</h1>
			<p class="hero-line max-w-[36rem] text-lg text-pretty sm:text-xl lg:text-2xl">
				{#each heroLine as part, i (i)}{#if part.hot}<Stylish banner={part.meme}>{part.text}</Stylish
						>{:else}{part.text}{/if}{/each}
			</p>
			<div class="hero-actions flex flex-col items-start">
			<ul class="hero-chips flex flex-wrap gap-2">
				{#each hero.chips as chip (chip.label)}
					<li class="bg-card/70 rounded-full border px-3.5 py-1 text-sm font-medium sm:text-base">
						<Stylish banner={chip.meme}>{chip.label}</Stylish>
					</li>
				{/each}
			</ul>
			<div class="flex flex-wrap items-center gap-2 sm:gap-3">
			<a
				href={hero.cta.href}
				class="hero-cta bg-primary text-primary-foreground inline-flex h-12 items-center gap-3 rounded-full pr-2 pl-6 text-lg font-bold transition-transform hover:scale-105"
			>
				{hero.cta.label}
				<span class="bg-primary-foreground/20 grid size-8 place-items-center rounded-full">
					<ArrowRight class="size-5" />
				</span>
			</a>
			<a
				href={hero.contact.href}
				class="hero-cta bg-card/70 inline-flex h-12 items-center rounded-full border px-6 text-lg font-bold transition-transform hover:scale-105"
			>
				{hero.contact.label}
			</a>
			</div>
			</div>
		</div>
	</section>
	<!-- screen two: the code intro, with the skyline beside it from lg, and under it on a tall tablet -->
	<section
		class="flex min-h-[calc(100dvh-6rem)] w-full snap-start flex-col justify-center pt-4 pb-16 lg:flex-row lg:items-center lg:gap-16 lg:py-8"
	>
		<div class="prose code-intro mx-auto w-full text-inherit lg:mx-0 lg:w-1/2 lg:max-w-none">
			<data.content />
		</div>
		<div class="skyline hidden flex-col justify-center gap-4 lg:flex lg:w-1/2">
			<!-- the skyline is a square: on short screens it is capped by height so its label stays on screen -->
			<div class="skyline-box mx-auto w-full max-w-[calc(100dvh-15rem)]"><GhSkyLine /></div>
			<h2 class="h1 w-full text-center">GitHub SkyLine</h2>
		</div>
	</section>
	<!-- below lg Tech and Langs are one snap screen each; from lg they share one -->
	<section class="contents lg:flex lg:min-h-[calc(100dvh-6rem)] lg:snap-start lg:items-center lg:gap-16 lg:py-16">
		<div class={half}>
			<h2 class={halfTitle}>
				<Stylish
					class="gotham-ultra text-4xl sm:text-5xl"
					banner={`/images/technology_memes/${picks.tech}`}
				>
					Tech
				</Stylish>
				<span class="gotham-ultra text-4xl sm:text-5xl"> I Like to Use...</span>
			</h2>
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
			<h2 class={halfTitle}>
				<Stylish
					class="gotham-ultra text-4xl sm:text-5xl"
					banner={`/images/programming_memes/${picks.langs}`}
				>
					Langs
				</Stylish>
				<span class="gotham-ultra text-4xl sm:text-5xl"> I Like to Use...</span>
			</h2>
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
	<section
		class="min-h-[calc(100dvh-6rem)] w-full snap-start flex flex-col justify-center py-4 lg:py-8"
		{@attach nearViewport((near) => near && (iconsNear = true), '100%', '100%')}
	>
		<div class="flex flex-col justify-center items-center w-full">
			<h2 bind:this={iconsTitle} class="flex gap-x-2 justify-center w-full flex-wrap text-center">
				<span class="gotham-ultra text-4xl sm:text-5xl">Some other </span>
				<Stylish
					class="gotham-ultra text-4xl sm:text-5xl"
					banner={`/images/programming_memes/${picks.things}`}
				>
					Things
				</Stylish>
				<span class="gotham-ultra text-4xl sm:text-5xl"> I have used... </span>
			</h2>
			<!-- the wall is pictures only (tiles with a background): the names are here for screen readers -->
			<ul class="sr-only">
				{#each otherNames as name (name)}<li>{name}</li>{/each}
			</ul>
			<div
				class="relative mt-4 w-full custom-stagger sm:mt-6"
				bind:this={iconsContainer}
				aria-hidden="true"
			></div>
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

<svelte:window onresize={() => handleResize()} onkeydown={handleKeys} />

<style>
	/* the scroller runs the full width of the screen, with the page's own margins as padding: the globe's far
	   half is cut by the edge of the screen, not by the edge of the column */
	.home-scroll {
		width: 100vw;
		margin-inline: calc((100% - 100vw) / 2);
		padding-inline: calc((100vw - 100%) / 2);
	}
	/* phones: a screen and a half. The first screen is the copy with the top half of the globe under it; the
	   half screen after it is room for the rest of the globe */
	.hero {
		--screen: calc(100dvh - 6rem);
		display: flex;
		flex-direction: column;
		height: calc(var(--screen) * 1.5);
		padding-top: clamp(0.25rem, 4dvh - 1rem, 2.5rem);
		padding-bottom: calc(var(--screen) / 2);
		/* nothing of the globe runs into the next screen; sideways it reaches the screen's edges */
		overflow-y: clip;
	}
	/* the copy fades as the page moves on to the globe, so nothing of it is left under the nav */
	.hero-copy {
		display: flex;
		flex-direction: column;
		gap: clamp(0.75rem, 2.4dvh, 1.5rem);
		padding-bottom: clamp(0.5rem, 1.5dvh, 1rem);
		opacity: calc(1 - var(--away, 0));
	}
	.hero.away .hero-copy {
		visibility: hidden;
	}
	.hero-actions {
		gap: clamp(0.75rem, 2.4dvh, 1.5rem);
	}
	/* after the copy, and out to both edges of the screen, past the page's margin */
	.hero-globe-box {
		order: 1;
		flex: 1;
		min-height: 10rem;
		margin-inline: -1rem;
	}
	/* from a tablet up: all the copy in a column on the left, the globe the full height on the right */
	@media (min-width: 640px) {
		.hero {
			flex-direction: row;
			align-items: stretch;
			height: auto;
			padding-block: 0;
			overflow-y: visible;
		}
		/* the copy takes the width its own lines need, and the globe gets all the rest */
		.hero-copy {
			flex: 0 1 auto;
			max-width: 62%;
			justify-content: center;
			opacity: 1;
			visibility: visible;
			min-width: 0;
			padding-block: clamp(0.5rem, 1.5dvh, 1rem);
		}
		.hero-globe-box {
			min-width: 0;
			min-height: 0;
			margin-inline: 0 calc((100% - 100vw) / 2);
		}
	}
	/* "Hi" and "I'm Ham!" share a line when there is room and stack on phones, where each stays whole down to 320px */
	.hero-title {
		font-size: clamp(3.25rem, min(17.5vw, 10.5dvh), 6rem);
		line-height: 1;
		font-weight: 700;
	}
	/* phones with the browser toolbars showing: the heading on one line and tighter copy, so the globe keeps its size */
	@media (max-width: 639px) and (max-height: 720px) {
		.hero-title {
			flex-wrap: nowrap;
			font-size: min(12.5vw, 3.25rem);
		}
		.hero-line {
			font-size: 1rem;
			line-height: 1.5rem;
		}
		.hero-chips {
			gap: 0.375rem;
		}
		.hero-chips li {
			padding-inline: 0.625rem;
			font-size: 0.8125rem;
		}
		.hero-cta {
			height: 2.75rem;
			font-size: 1rem;
		}
	}
	/* the code intro: smaller type on phones, so fewer lines run past the edge of the block */
	.code-intro :global(p) {
		margin-top: 0 !important;
		margin-bottom: 0.75rem;
	}
	.code-intro :global(pre) {
		margin-block: 0;
	}
	/* from lg the code grows with the screen: it owns half of it */
	@media (min-width: 1024px) {
		.code-intro :global(p) {
			font-size: clamp(1rem, 1.15vw, 1.375rem);
		}
		.code-intro :global(pre code) {
			font-size: clamp(0.8rem, 0.95vw, 1.05rem);
		}
	}
	/* a tall tablet (portrait): room for the skyline under the code, sized by the height the code leaves */
	@media (min-width: 768px) and (max-width: 1023px) and (min-height: 900px) {
		.skyline {
			display: flex;
			margin-top: 1.5rem;
		}
		.skyline-box {
			max-width: calc(100dvh - 38rem);
		}
	}
	@media (max-width: 639px) {
		.code-intro :global(pre code) {
			font-size: 0.75rem;
			line-height: 1.6;
		}
		/* a line too long for the phone wraps, and what wraps hangs indented, instead of running off the block's edge
		   (each line becomes a row: the line breaks between them are not drawn inside a flex box) */
		.code-intro :global(pre.twoslash > code) {
			display: flex;
			flex-direction: column;
			white-space: pre-wrap;
		}
		.code-intro :global(pre.twoslash > code > .line) {
			min-height: 1lh;
			padding-left: 6ch;
			text-indent: -6ch;
		}
		.code-intro :global(.twoslash-popup-container) {
			text-indent: 0;
		}
		/* a type popup that is not open takes no room: closed ones gave the block 70px of sideways scroll into nothing */
		.code-intro :global(pre.twoslash :not(:hover) > .twoslash-popup-container) {
			display: none;
		}
		/* a comment that is only an emote moves down whole, the emote does not leave its slashes behind */
		.code-intro :global(pre.twoslash .line span:has(> .custom-emoji)) {
			white-space: nowrap;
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
		/* its own layer, drawn once: the ripple then only moves layers, nothing is redrawn while it runs */
		will-change: transform;
	}
</style>
