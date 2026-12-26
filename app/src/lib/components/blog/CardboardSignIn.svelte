<!-- posts load on demand: the styles go out inside the page, not as a stylesheet that lands after it -->
<svelte:options css="injected" />

<script lang="ts">
	import { tick } from 'svelte';

	/**
	 * Cardboard's sign-in as a toy, in the order its server does things. Proving an account: a random
	 * code kept for that account, then the newest post on its profile is read, first who wrote it, then
	 * its title. Letting an app in: one row holds the one-minute code, which the swap overwrites with
	 * two tokens. A refresh overwrites both again and a revoke deletes the row.
	 */
	const ME = 'boxcat';
	const people = [
		{ name: ME, note: 'you' },
		{ name: 'famousfox', note: 'not you' }
	];
	const smug =
		"hehe, acting smug eh? you're not the owner of this account, this incident will be reported to the account owner. have a nice day :)";

	type Step = 'pick' | 'prove' | 'allow' | 'swap' | 'use';
	type Fact = { label: string; value?: string };
	type Grant = { code?: string; access?: string; refresh?: string };

	const firstPosts = () => ({
		boxcat: { title: 'hello guilded', by: 'boxcat' },
		famousfox: { title: 'gm everyone', by: 'famousfox' }
	});

	let step = $state<Step>('pick');
	let account = $state(ME);
	let posts = $state<Record<string, { title: string; by: string }>>(firstPosts());
	/** the code to post, as Cardboard keeps it for the chosen account */
	let proof = $state('');
	let known = $state(false);
	/** Cardboard's row for this app, and what the app itself is holding: they can disagree */
	let row = $state<Grant>();
	let held = $state<Grant>({});
	let profile = $state(false);

	let error = $state('');
	let message = $state('Pick a name to start.');
	let controls = $state<HTMLElement>();

	/** the first characters of a random ID, enough to tell them apart */
	const id = () =>
		Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) =>
			b.toString(16).padStart(2, '0')
		).join('');

	const stages: { name: string; steps: Step[] }[] = [
		{ name: 'prove it', steps: ['pick', 'prove'] },
		{ name: 'allow', steps: ['allow'] },
		{ name: 'swap', steps: ['swap'] },
		{ name: 'use', steps: ['use'] }
	];

	const sides = $derived.by(() => {
		const browser: Fact[] = [{ label: 'Guilded account', value: ME }];
		if (step === 'prove') browser.push({ label: 'code to post', value: proof });
		if (known) browser.push({ label: 'Cardboard cookie', value: '30 days' });

		const cardboard: Fact[] = [];
		if (step === 'prove') cardboard.push({ label: `code for ${account}`, value: proof });
		if (known) cardboard.push({ label: 'this browser is', value: ME });
		if (row?.code) cardboard.push({ label: 'one-minute code', value: row.code });
		if (row?.access) cardboard.push({ label: 'access token', value: row.access });
		if (row?.refresh) cardboard.push({ label: 'refresh token', value: row.refresh });

		const app: Fact[] = [{ label: 'its own secret' }];
		if (held.code) app.push({ label: 'one-minute code', value: held.code });
		if (held.access) app.push({ label: 'access token', value: held.access });
		if (held.refresh) app.push({ label: 'refresh token', value: held.refresh });
		if (profile) app.push({ label: 'name, picture, bio', value: ME });

		return [
			{ name: 'Your browser', facts: browser },
			{ name: 'Cardboard', facts: cardboard },
			{ name: 'Doodle Club', facts: app }
		];
	});

	/** says what happened, and keeps the keyboard inside the demo when its button is gone */
	async function say(text: string, wrong = '') {
		message = text;
		error = wrong;
		const inside = controls?.contains(document.activeElement);
		await tick();
		if (inside && !controls?.contains(document.activeElement))
			controls?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true });
	}

	function pick(name: string) {
		account = name;
		proof = id();
		step = 'prove';
		say(`Cardboard made a code for ${name}. It lasts five minutes.`);
	}
	function post() {
		posts[account] = { title: proof, by: ME };
		say(`The code is now the newest post on ${account}'s profile.`);
	}
	function check() {
		const newest = posts[account];
		if (newest.by !== account) return say('', smug);
		if (newest.title !== proof) {
			step = 'pick';
			proof = '';
			return say(`The newest post says "${newest.title}", so it's back to the start.`);
		}
		known = true;
		proof = '';
		step = 'allow';
		say(`The newest post is the code, and ${ME} wrote it. Cardboard believes you.`);
	}
	function authorize() {
		row = { code: id() };
		held = { ...row };
		step = 'swap';
		say('You are back at Doodle Club, with a code in the address. It lasts one minute.');
	}
	function wait() {
		row = undefined;
		say('A minute went by and Cardboard threw the code away.');
	}
	function swap() {
		if (!row)
			return say(
				'Doodle Club has to send you to Authorize again.',
				'invalid code, has it expired?'
			);
		row = { access: id(), refresh: id() };
		held = { ...row };
		step = 'use';
		say('Doodle Club sent the code with its secret and got two tokens. The code is used up.');
	}
	function read() {
		if (!row)
			return say(
				'Doodle Club still has its token, but Cardboard no longer knows it.',
				'invalid token'
			);
		profile = true;
		say('Doodle Club read what anyone could see on your Guilded profile.');
	}
	function refresh() {
		if (!row) return say('The refresh token went with the rest.', 'invalid code, has it expired?');
		row = { access: id(), refresh: id() };
		held = { ...row };
		say('Two new tokens, good for 30 days. The old pair stopped working.');
	}
	function revoke() {
		row = undefined;
		say('You removed Doodle Club. Now let it read your profile.');
	}
	function restart() {
		step = 'pick';
		account = ME;
		posts = firstPosts();
		proof = '';
		known = profile = false;
		row = undefined;
		held = {};
		say('Pick a name to start.');
	}
</script>

<figure
	class="cardboard not-prose @container bg-card text-card-foreground my-6 overflow-hidden rounded-lg border p-3 sm:p-4"
>
	<ol class="stages">
		{#each stages as stage, i (stage.name)}
			<li aria-current={stage.steps.includes(step) ? 'step' : undefined}>{i + 1}. {stage.name}</li>
		{/each}
	</ol>

	<div class="ask mt-4">
		{#if step === 'pick'}
			<p>Cardboard asks: which Guilded account is yours?</p>
		{:else if step === 'prove'}
			<p>
				Cardboard asks: publish a post on {account}'s profile with the title
				<code>{proof}</code>, then press Check.
			</p>
			<div class="post">
				<span class="text-muted-foreground text-xs">newest post on {account}'s profile</span>
				<strong>{posts[account].title}</strong>
				<span class="text-muted-foreground text-xs">by {posts[account].by}</span>
			</div>
		{:else if step === 'allow'}
			<p>Cardboard asks: let Doodle Club know who you are?</p>
		{:else if step === 'swap'}
			<p>Doodle Club has a code, and its server has to swap it in time.</p>
		{:else}
			<p>
				{row ? 'Doodle Club is signed in for you.' : 'Doodle Club has been removed.'}
			</p>
		{/if}
	</div>

	<div class="mt-3 flex flex-wrap gap-2" bind:this={controls} role="group" aria-label="what to do">
		{#if step === 'pick'}
			{#each people as person (person.name)}
				<button type="button" class="act" onclick={() => pick(person.name)}>
					{person.name} <span class="note">({person.note})</span>
				</button>
			{/each}
		{:else}
			{#if step === 'prove'}
				<button type="button" class="act" onclick={post}>Post the code</button>
				<button type="button" class="act" onclick={check}>Check</button>
			{:else if step === 'allow'}
				<button type="button" class="act" onclick={authorize}>Authorize</button>
			{:else if step === 'swap'}
				<button type="button" class="act" onclick={swap}>Swap the code</button>
				{#if row}
					<button type="button" class="act" onclick={wait}>Wait a minute</button>
				{:else}
					<button type="button" class="act" onclick={authorize}>Authorize again</button>
				{/if}
			{:else}
				<button type="button" class="act" onclick={read}>Read profile</button>
				<button type="button" class="act" onclick={refresh}>Refresh</button>
				{#if row}
					<button type="button" class="act" onclick={revoke}>Revoke</button>
				{:else}
					<button type="button" class="act" onclick={authorize}>Authorize again</button>
				{/if}
			{/if}
			<button type="button" class="act quiet" onclick={restart}>Start over</button>
		{/if}
	</div>

	<p class="status text-sm" aria-live="polite">
		{#if error}<strong class="text-destructive">{error}</strong>{/if}
		{message}
	</p>

	<div class="mt-3 text-sm font-medium">What each side knows</div>
	<div class="sides mt-2">
		{#each sides as side (side.name)}
			<section class="bg-muted/40 rounded-md border p-2.5" aria-label="what {side.name} knows">
				<div class="text-xs font-bold">{side.name}</div>
				<ul>
					{#each side.facts as fact (fact.label + fact.value)}
						<li>
							<span class="text-muted-foreground">{fact.label}</span>
							{#if fact.value}<code>{fact.value}</code>{/if}
						</li>
					{:else}
						<li class="text-muted-foreground">nothing yet</li>
					{/each}
				</ul>
			</section>
		{/each}
	</div>
	<figcaption class="text-muted-foreground mt-3 text-xs">
		Simulated in your browser. The people, the app and the codes are made up and shortened, and
		nothing is sent anywhere. The messages in red are the ones Cardboard gave.
	</figcaption>
</figure>

<style>
	/* the page's own rules for paragraphs and lists reach in here, these win */
	.cardboard :is(p, ul, ol, li) {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.cardboard p {
		line-height: 1.5;
	}
	.stages {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
		font-size: 0.75rem;
		color: var(--muted-foreground);
	}
	.stages [aria-current] {
		color: var(--foreground);
		font-weight: 700;
		text-decoration: underline;
		text-underline-offset: 0.35em;
		text-decoration-thickness: 2px;
	}
	.ask {
		display: grid;
		gap: 0.75rem;
	}
	.post {
		display: grid;
		gap: 0.125rem;
		border: 1px dashed var(--border);
		border-radius: 0.375rem;
		padding: 0.625rem 0.75rem;
	}
	code {
		font-family: var(--font-mono, ui-monospace, monospace);
		font-size: 0.875em;
		font-weight: 600;
		overflow-wrap: anywhere;
	}
	.act {
		min-height: 2.5rem;
		padding: 0.375rem 0.875rem;
		border: 1px solid var(--foreground);
		border-radius: 0.375rem;
		background: var(--foreground);
		color: var(--background);
		font-size: 0.875rem;
		font-weight: 600;
		touch-action: manipulation;
	}
	.act .note {
		font-weight: 400;
	}
	.act.quiet {
		border-color: var(--border);
		background: transparent;
		color: var(--foreground);
	}
	.act:focus-visible {
		outline: 3px solid var(--ring);
		outline-offset: 2px;
	}
	.cardboard .status {
		margin-top: 0.75rem;
		min-height: 3.75rem;
	}
	.sides {
		display: grid;
		gap: 0.5rem;
	}
	.cardboard .sides ul {
		display: grid;
		gap: 0.25rem;
		margin-top: 0.375rem;
		font-size: 0.8125rem;
	}
	.sides li {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0 0.5rem;
		border-radius: 0.25rem;
		animation: learned 1.2s ease-out;
	}
	@keyframes learned {
		from {
			background: color-mix(in oklab, var(--ring) 45%, transparent);
		}
	}
	@container (min-width: 38rem) {
		.sides {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.sides ul {
			min-height: 6.5rem;
			align-content: start;
		}
		.cardboard .status {
			min-height: 2.5rem;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.sides li {
			animation: none;
		}
	}
</style>
