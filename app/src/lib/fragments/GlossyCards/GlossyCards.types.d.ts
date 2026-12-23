import type { Component } from 'svelte';

export interface IGlossyCard {
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	component: Component<any>;
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	value: Record<string, any>;
}

export interface IGlossyCards {
	cards: IGlossyCard[];
	height?: number;
	width?: number;
}
