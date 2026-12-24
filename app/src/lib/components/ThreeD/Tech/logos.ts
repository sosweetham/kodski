/**
 * What each logo model shows: its name, and the flat icon (static/icons) that holds its place until the 3D one
 * is on screen. `themed` icons come as -Light and -Dark files.
 */
export const logos: Record<string, { name: string; icon?: string; themed?: boolean }> = {
	'/models/svelteLogo.glb': { name: 'Svelte', icon: 'Svelte' },
	'/models/tauriLogo.glb': { name: 'Tauri', icon: 'Tauri', themed: true },
	'/models/godotLogo.glb': { name: 'Godot', icon: 'Godot', themed: true },
	'/models/blenderLogo.glb': { name: 'Blender', icon: 'Blender', themed: true },
	'/models/magicaVoxel.glb': { name: 'MagicaVoxel' },
	'/models/asepriteLogo.glb': { name: 'Aseprite' },
	'/models/rustLogo.glb': { name: 'Rust', icon: 'Rust' },
	'/models/TSLogo.glb': { name: 'TypeScript', icon: 'TypeScript' },
	'/models/goLogo.glb': { name: 'Go', icon: 'GoLang' },
	'/models/swiftLogo.glb': { name: 'Swift', icon: 'Swift' },
	'/models/PythonLogo.glb': { name: 'Python', icon: 'Python', themed: true },
	'/models/CLogo.glb': { name: 'C', icon: 'C' }
};
