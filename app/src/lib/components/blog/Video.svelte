<svelte:options css="injected" />

<script lang="ts">
	/**
	 * A YouTube video that costs nothing until you ask for it: a picture and a play button from this
	 * site, and the player (from youtube-nocookie.com) only once the button is pressed.
	 * Without scripts the picture is a plain link to the video.
	 */
	let {
		id,
		title,
		poster,
		caption = ''
	}: {
		/** the video's id: the part after youtu.be/ */
		id: string;
		/** what the video shows, for the player's label */
		title: string;
		/** a picture from this site to stand in for the player */
		poster: string;
		caption?: string;
	} = $props();

	let playing = $state(false);
</script>

<figure class="not-prose my-6">
	<div class="frame bg-card overflow-hidden rounded-lg border">
		{#if playing}
			<iframe
				src="https://www.youtube-nocookie.com/embed/{id}?autoplay=1&rel=0"
				{title}
				allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
				allowfullscreen
				referrerpolicy="strict-origin-when-cross-origin"
			></iframe>
		{:else}
			<a
				href="https://youtu.be/{id}"
				target="_blank"
				rel="noopener noreferrer"
				aria-label="Play the video: {title}"
				onclick={(event) => {
					event.preventDefault();
					playing = true;
				}}
			>
				<img src={poster} alt="" loading="lazy" decoding="async" />
				<span class="play" aria-hidden="true"></span>
			</a>
		{/if}
	</div>
	{#if caption}
		<figcaption class="text-muted-foreground mt-2 text-sm">{caption}</figcaption>
	{/if}
</figure>

<style>
	.frame {
		position: relative;
		aspect-ratio: 16 / 9;
	}
	iframe,
	a,
	img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		border: 0;
	}
	img {
		object-fit: cover;
		transition: transform 0.4s;
	}
	a:hover img,
	a:focus-visible img {
		transform: scale(1.03);
	}
	a:focus-visible {
		outline: 2px solid var(--ring);
		outline-offset: -2px;
	}
	.play {
		position: absolute;
		top: 50%;
		left: 50%;
		width: 4.5rem;
		height: 4.5rem;
		translate: -50% -50%;
		border-radius: 9999px;
		background: var(--primary);
		box-shadow: 0 0.5rem 1.5rem rgb(0 0 0 / 0.35);
	}
	.play::after {
		content: '';
		position: absolute;
		top: 50%;
		left: 54%;
		translate: -50% -50%;
		border-style: solid;
		border-width: 0.8rem 0 0.8rem 1.3rem;
		border-color: transparent transparent transparent var(--primary-foreground);
	}
	@media (prefers-reduced-motion: reduce) {
		img {
			transition: none;
		}
		a:hover img,
		a:focus-visible img {
			transform: none;
		}
	}
</style>
