import type { Attachment } from 'svelte/attachments';

/** Gives every code block inside a "Copy" button. The clipboard needs https (or localhost): no button without it. */
export const copyCode: Attachment<HTMLElement> = (root) => {
	if (!navigator.clipboard) return;
	const buttons = [...root.querySelectorAll('pre')].map((pre) => {
		const code = pre.querySelector('code')?.textContent ?? '';
		const button = document.createElement('button');
		button.type = 'button';
		button.className = 'copy-code';
		button.textContent = 'Copy';
		button.setAttribute('aria-live', 'polite');
		let timer: ReturnType<typeof setTimeout>;
		button.addEventListener('click', async () => {
			clearTimeout(timer);
			button.textContent = await navigator.clipboard.writeText(code).then(
				() => 'Copied',
				() => 'Failed'
			);
			timer = setTimeout(() => (button.textContent = 'Copy'), 1500);
		});
		pre.append(button);
		return button;
	});
	return () => buttons.forEach((button) => button.remove());
};
