<!-- posts load on demand: the styles go out inside the page, not as a stylesheet that lands after it -->
<svelte:options css="injected" />

<script lang="ts">
	/**
	 * How Purrse came out of HazyQuill: the money code used to live inside the fiction site,
	 * and now it is its own service that the site calls. Boxes only, no numbers.
	 */
	let after = $state(false);
</script>

<figure
	class="not-prose bg-card text-card-foreground my-6 overflow-hidden rounded-lg border p-3 sm:p-4"
>
	<div class="flex gap-1.5" role="group" aria-label="before or after">
		<button type="button" class="pick" class:on={!after} aria-pressed={!after} onclick={() => (after = false)}>
			Before
		</button>
		<button type="button" class="pick" class:on={after} aria-pressed={after} onclick={() => (after = true)}>
			After
		</button>
	</div>

	<div class="flow mt-3" class:after aria-live="polite">
		<section class="box">
			<h4>HazyQuill</h4>
			<ul>
				<li>stories and chapters</li>
				<li>readers and authors</li>
				{#if !after}
					<li class="money">checkout</li>
					<li class="money">the ledger</li>
					<li class="money">paying authors</li>
				{/if}
			</ul>
		</section>
		{#if after}
			<span class="arrow" aria-hidden="true">→</span>
			<section class="box money">
				<h4>Purrse</h4>
				<ul>
					<li>checkout</li>
					<li>the ledger</li>
					<li>paying sellers</li>
				</ul>
			</section>
		{/if}
		<span class="arrow" aria-hidden="true">→</span>
		<section class="box plain">
			<h4>Stripe Connect</h4>
			<ul>
				<li>cards in</li>
				<li>bank transfers out</li>
			</ul>
		</section>
	</div>
	<figcaption class="text-muted-foreground mt-2 text-xs">
		{after
			? 'After: the money has its own home, and the fiction site is just its first customer.'
			: 'Before: a fiction site with a payments company hiding inside it.'}
	</figcaption>
</figure>

<style>
	.flow {
		display: flex;
		flex-wrap: wrap;
		align-items: stretch;
		gap: 0.5rem;
		min-height: 11rem;
	}
	.box {
		flex: 1 1 9rem;
		border: 1px solid var(--border);
		border-radius: 0.5rem;
		padding: 0.6rem 0.75rem;
		background: color-mix(in oklab, var(--muted) 40%, transparent);
	}
	.box.money {
		border-color: color-mix(in oklab, var(--primary) 60%, var(--border));
		background: color-mix(in oklab, var(--primary) 10%, transparent);
	}
	.box.plain {
		border-style: dashed;
	}
	h4 {
		margin: 0 0 0.35rem;
		font-size: 0.875rem;
		font-weight: 700;
	}
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: 0.8125rem;
		line-height: 1.6;
	}
	li.money {
		color: var(--link);
		font-weight: 600;
	}
	.arrow {
		align-self: center;
		color: var(--muted-foreground);
	}
	/* on a phone the boxes stack, and the arrows point down */
	@media (max-width: 30rem) {
		.flow {
			flex-direction: column;
		}
		.box {
			flex: 0 0 auto;
		}
		.arrow {
			transform: rotate(90deg);
		}
	}
	.pick {
		min-height: 2.5rem;
		border: 1px solid var(--border);
		border-radius: 9999px;
		padding-inline: 0.9rem;
		font-size: 0.8125rem;
	}
	.pick:hover {
		background: var(--accent);
	}
	.pick.on {
		background: var(--tertiary);
		color: var(--background);
		border-color: transparent;
		font-weight: 700;
	}
</style>
