import { mode } from 'mode-watcher';
import { theme } from '$lib/stores/theme.svelte';

let ctx: CanvasRenderingContext2D | null = null;

/**
 * Resolve a theme token (e.g. '--primary', '--background', '--chart-2') to '#rrggbb' for canvas / WebGL.
 * Tokens are color-mix() expressions, so this paints the colour once and reads the pixel back.
 * Browser only. Re-run it when `themeKey()` changes.
 */
export function themeColor(token: string, el: Element = document.body): string {
	const probe = document.createElement('span');
	probe.style.color = `var(${token})`;
	probe.style.display = 'none';
	el.appendChild(probe);
	const css = getComputedStyle(probe).color;
	probe.remove();
	ctx ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
	if (!ctx) return '#888888';
	ctx.clearRect(0, 0, 1, 1);
	ctx.fillStyle = '#000';
	ctx.fillStyle = css;
	ctx.fillRect(0, 0, 1, 1);
	const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
	return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
}

/** Changes whenever the palette or light/dark mode changes: read it inside $derived / $effect. */
export function themeKey(): string {
	return `${theme.current}:${mode.current ?? 'light'}`;
}
