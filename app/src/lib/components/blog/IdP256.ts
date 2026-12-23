/**
 * The browser standing in for a phone's key chip in the blog demos: a P-256 key WebCrypto refuses to
 * export, and the two text formats tauri-plugin-crypto-hw hands back (0x hex, z + base58btc).
 */

const ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';

/** multibase base58btc, the way the plugin encodes a signature: 'z' + base58 */
export function base58btc(bytes: Uint8Array): string {
	let n = 0n;
	for (const b of bytes) n = (n << 8n) | BigInt(b);
	let out = '';
	while (n > 0n) {
		out = ALPHABET[Number(n % 58n)] + out;
		n /= 58n;
	}
	// leading zero bytes survive as '1'
	for (const b of bytes) {
		if (b !== 0) break;
		out = '1' + out;
	}
	return 'z' + out;
}

/** '0x' + hex, the way the plugin encodes a public key */
export const hex0x = (bytes: Uint8Array): string =>
	'0x' + Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

const ECDSA = { name: 'ECDSA', namedCurve: 'P-256' } as const;
const SHA256 = { name: 'ECDSA', hash: 'SHA-256' } as const;
const utf8 = (text: string) => new TextEncoder().encode(text);

/** `extractable: false`: the private half can sign, and that is all it can do */
export const generateKey = () => crypto.subtle.generateKey(ECDSA, false, ['sign', 'verify']);

export const publicKeyBytes = async (pair: CryptoKeyPair) =>
	new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey));

export const sign = async (pair: CryptoKeyPair, payload: string) =>
	new Uint8Array(await crypto.subtle.sign(SHA256, pair.privateKey, utf8(payload)));

export const verify = (pair: CryptoKeyPair, payload: string, signature: Uint8Array<ArrayBuffer>) =>
	crypto.subtle.verify(SHA256, pair.publicKey, signature, utf8(payload));

/** always throws: the browser will not hand the private key over */
export const exportPrivateKey = (pair: CryptoKeyPair) =>
	crypto.subtle.exportKey('pkcs8', pair.privateKey);

/** start…end, for long keys and signatures on a narrow screen */
export const clip = (text: string, head = 14, tail = 8) =>
	text.length <= head + tail + 1 ? text : `${text.slice(0, head)}…${text.slice(-tail)}`;
