<script lang="ts">
	import { phonePictures } from '$lib/post-parts';

	/**
	 * The same screen on an iPhone and an Android phone, side by side. The files are
	 * /static/images/docs/<of>/<shot>-ios.webp and -android.webp.
	 */
	let {
		of,
		shot,
		alt,
		caption = '',
		crop,
		wide = false,
		only
	}: {
		/** the project's folder of pictures */
		of: string;
		shot: string;
		/** what is on the screen; the platform is added in front */
		alt: string;
		caption?: string;
		/** show only this end of the screen */
		crop?: 'top' | 'bottom';
		/** tablet pictures: one under the other */
		wide?: boolean;
		only?: 'ios' | 'android';
	} = $props();

	const pictures = $derived(phonePictures(of, shot, alt, only));
</script>

<figure class="not-prose my-8">
	<div
		class="mx-auto grid justify-center gap-3 sm:gap-6 {wide
			? 'max-w-xl grid-cols-1'
			: pictures.length === 1
				? 'max-w-[15rem] grid-cols-1'
				: 'max-w-lg grid-cols-2'}"
	>
		{#each pictures as picture (picture.id)}
			<div class="min-w-0">
				<div
					class="bg-card overflow-hidden border shadow-md {wide || picture.id === 'android'
						? 'rounded-xl'
						: 'rounded-2xl sm:rounded-3xl'}"
					style:aspect-ratio={crop ? '10 / 9' : undefined}
				>
					<img
						src={picture.src}
						alt={picture.alt}
						loading="lazy"
						decoding="async"
						class={crop
							? `size-full object-cover ${crop === 'top' ? 'object-top' : 'object-bottom'}`
							: 'h-auto w-full'}
						style:aspect-ratio={crop || wide
							? undefined
							: picture.id === 'ios'
								? '720 / 1566'
								: '720 / 1600'}
					/>
				</div>
				<div class="text-muted-foreground mt-2 text-center text-xs font-medium">
					{picture.label}
				</div>
			</div>
		{/each}
	</div>
	{#if caption}
		<figcaption class="text-muted-foreground mx-auto mt-2 max-w-lg text-center text-sm">
			{caption}
		</figcaption>
	{/if}
</figure>
