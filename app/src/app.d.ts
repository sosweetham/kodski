// See https://svelte.dev/docs/kit/types#app.d.ts
import type { ThemeName } from '$lib/config';

declare global {
	namespace App {
		interface Locals {
			theme: ThemeName;
		}
		// interface PageData {}
		// interface Error {}
		// interface Platform {}
	}
}

export {};
