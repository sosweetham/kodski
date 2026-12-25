/** How to reach me. The contact block, the /contact page and the footer all read from here. */
export const contact = {
	title: 'Like what you see?',
	hot: 'Contact me.',
	banner: '/emojis/pikahi.gif',
	line: 'If my work looks like what you need, tell me what you are building.',
	email: 'ham@kodski.com',
	links: [
		{ label: 'GitHub', href: 'https://github.com/sosweetham', icon: 'Github', themed: true },
		{ label: 'LinkedIn', href: 'https://www.linkedin.com/in/soham-jaiswal/', icon: 'LinkedIn' },
		{ label: 'X', href: 'https://x.com/sosweetham', icon: 'Twitter' },
		{ label: 'Discord server', href: 'https://discord.gg/vMrJ9gCywU', icon: 'Discord' }
	] as { label: string; href: string; icon: string; themed?: boolean }[],
	/** my own rules for Discord DMs, so nobody waits on a request I will not see */
	discord: {
		name: 'sosweetham',
		note: 'I don’t accept random friend requests, and vague message requests get ignored. Say what you need in the first message.'
	}
};
