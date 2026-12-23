<script lang="ts">
	import type { HTMLImgAttributes } from 'svelte/elements';

	let { alt = '', src = '', ...rest }: HTMLImgAttributes = $props();
</script>

<img {...rest} {src} {alt} loading="lazy" />
