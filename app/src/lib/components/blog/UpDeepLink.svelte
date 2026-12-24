<!-- posts load on demand: the styles go out inside the page, not as a stylesheet that lands after it -->
<svelte:options css="injected" />

<script lang="ts">
	/**
	 * tauri-apps/plugins-workspace #2870 as a toy: type a link, see what the deep-link plugin's build
	 * script made of it before the pull request and after. The rules are read off build.rs and
	 * config.rs on both sides of the diff; the output is trimmed to the lines that matter.
	 */
	const presets = ['w3ds://', 'w3ds://auth', 'https://tauri.app', 'https://'];

	let link = $state(presets[0]);

	const parsed = $derived.by(() => {
		const m = link.trim().match(/^([a-z][a-z0-9+.-]*)(?::\/\/([^/?#\s]*))?/i);
		if (!m) return null;
		return { scheme: m[1].toLowerCase(), host: m[2] ?? '' };
	});

	type Out = { tone: 'ok' | 'bad' | 'off'; lines: string[]; note?: string };
	type Build = { error?: string; android?: Out; ios?: Out };

	const web = (scheme: string) => scheme === 'https' || scheme === 'http';

	const filter = (scheme: string, host: string, verify: boolean) => [
		verify ? '<intent-filter android:autoVerify="true">' : '<intent-filter>',
		`  <data android:scheme="${scheme}" />`,
		...(host ? [`  <data android:host="${host}" />`] : [])
	];

	/** before: `host` was a required field, every filter was auto-verified, every host became an app link */
	function before(scheme: string, host: string): Build {
		if (!host) return { error: 'host is a required field' };
		const custom = !web(scheme);
		return {
			android: {
				tone: custom ? 'bad' : 'ok',
				lines: filter(scheme, host, true),
				note: custom ? 'autoVerify, for a scheme with no domain' : undefined
			},
			ios: {
				tone: custom ? 'bad' : 'ok',
				lines: [`entitlement  applinks:${host}`],
				note: custom ? 'an app link to nowhere. The scheme: Info.plist, by hand' : undefined
			}
		};
	}

	/** after: host is optional, app-link behaviour only for http(s) with a host (or when you say so) */
	function after(scheme: string, host: string): Build {
		if (web(scheme) && !host) return { error: 'Web link requires a host' };
		if (web(scheme)) {
			return {
				android: { tone: 'ok', lines: filter(scheme, host, true) },
				ios: { tone: 'ok', lines: [`entitlement  applinks:${host}`] }
			};
		}
		return {
			android: { tone: 'ok', lines: filter(scheme, host, false) },
			ios: {
				tone: 'ok',
				lines: [`Info.plist  CFBundleURLSchemes: ${scheme}`],
				note: 'no entitlement'
			}
		};
	}

	const config = $derived(
		parsed
			? `{ "scheme": ["${parsed.scheme}"]${parsed.host ? `, "host": "${parsed.host}"` : ''} }`
			: ''
	);
	const sides = $derived(
		parsed
			? [
					{ name: 'before', build: before(parsed.scheme, parsed.host) },
					{ name: 'after', build: after(parsed.scheme, parsed.host) }
				]
			: []
	);
</script>

{#snippet out(label: string, o: Out)}
	<div class="out" class:bad={o.tone === 'bad'}>
		<span class="label">{label}</span>
		<div class="code">{o.lines.join('\n')}</div>
		{#if o.note}<span class="note">{o.note}</span>{/if}
	</div>
{/snippet}

<figure
	class="not-prose @container bg-card text-card-foreground my-6 overflow-hidden rounded-lg border p-3 sm:p-4"
>
	<label class="text-muted-foreground mb-1 block font-mono text-xs" for="up-link"
		>the link your app should open</label
	>
	<input
		id="up-link"
		bind:value={link}
		spellcheck="false"
		autocapitalize="off"
		autocomplete="off"
		inputmode="url"
		class="bg-muted/60 focus-visible:ring-ring h-11 w-full min-w-0 rounded-md border px-3 font-mono text-sm outline-none focus-visible:ring-2"
	/>
	<div class="mt-2 flex flex-wrap gap-2">
		{#each presets as preset (preset)}
			<button
				type="button"
				class="chip"
				aria-pressed={link === preset}
				onclick={() => (link = preset)}>{preset}</button
			>
		{/each}
	</div>

	{#if parsed}
		<div class="mt-4">
			<span class="label">tauri.conf.json · plugins · deep-link · mobile</span>
			<div class="code config">{config}</div>
		</div>

		<div class="sides mt-3">
			{#each sides as side (side.name)}
				<section class="side" class:broken={side.build.error}>
					<div class="title">
						{side.name}
						<span class="state">{side.build.error ? 'build fails' : 'builds'}</span>
					</div>
					{#if side.build.error}
						<div class="error">{side.build.error}</div>
					{:else}
						{#if side.build.android}{@render out('android', side.build.android)}{/if}
						{#if side.build.ios}{@render out('ios', side.build.ios)}{/if}
					{/if}
				</section>
			{/each}
		</div>
	{:else}
		<div class="text-muted-foreground mt-4 font-mono text-xs">
			a link starts with a scheme, like w3ds://
		</div>
	{/if}
</figure>

<style>
	.label {
		display: block;
		font-family: var(--font-mono, ui-monospace, monospace);
		font-size: 0.75rem;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: var(--muted-foreground);
	}
	.code {
		margin: 0.2rem 0 0;
		font-family: var(--font-mono, ui-monospace, monospace);
		font-size: 0.75rem;
		line-height: 1.6;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
	.config {
		border-radius: calc(var(--radius) - 4px);
		padding: 0.4rem 0.6rem;
		background: color-mix(in oklab, var(--muted) 60%, transparent);
	}
	.chip {
		min-height: 2.5rem;
		border-radius: 999px;
		border: 1px solid var(--border);
		padding: 0 0.8rem;
		font-family: var(--font-mono, ui-monospace, monospace);
		font-size: 12px;
		transition:
			background-color 150ms,
			color 150ms;
	}
	.chip:hover {
		background: var(--accent);
	}
	.chip[aria-pressed='true'] {
		background: var(--primary);
		color: var(--primary-foreground);
		border-color: transparent;
	}
	.sides {
		display: grid;
		gap: 0.75rem;
	}
	@container (min-width: 36rem) {
		.sides {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	.side {
		display: flex;
		min-width: 0;
		flex-direction: column;
		gap: 0.6rem;
		border-radius: calc(var(--radius) - 2px);
		border: 1px solid var(--border);
		padding: 0.6rem 0.7rem;
	}
	.side.broken {
		border-color: var(--destructive);
	}
	.title {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		font-size: 0.95rem;
		font-weight: 800;
	}
	.state {
		border-radius: 999px;
		padding: 0.05rem 0.55rem;
		font-family: var(--font-mono, ui-monospace, monospace);
		font-size: 0.75rem;
		font-weight: 700;
		background: color-mix(in oklab, var(--primary) 18%, transparent);
	}
	.broken .state {
		background: var(--destructive);
		color: #fff;
	}
	.error {
		font-family: var(--font-mono, ui-monospace, monospace);
		font-size: 12px;
		color: var(--destructive);
	}
	.out.bad .code {
		text-decoration: underline wavy var(--destructive);
		text-decoration-thickness: 1px;
		text-underline-offset: 3px;
	}
	.note {
		display: block;
		margin-top: 0.15rem;
		font-size: 12px;
		color: var(--muted-foreground);
	}
	.out.bad .note {
		color: var(--destructive);
	}
	@media (prefers-reduced-motion: reduce) {
		.chip {
			transition: none;
		}
	}
</style>
