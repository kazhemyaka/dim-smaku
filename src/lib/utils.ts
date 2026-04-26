import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

const CYRILLIC_TO_LATIN: Record<string, string> = {
	а: 'a',
	б: 'b',
	в: 'v',
	г: 'h',
	ґ: 'g',
	д: 'd',
	е: 'e',
	є: 'ye',
	ж: 'zh',
	з: 'z',
	и: 'y',
	і: 'i',
	ї: 'yi',
	й: 'y',
	к: 'k',
	л: 'l',
	м: 'm',
	н: 'n',
	о: 'o',
	п: 'p',
	р: 'r',
	с: 's',
	т: 't',
	у: 'u',
	ф: 'f',
	х: 'kh',
	ц: 'ts',
	ч: 'ch',
	ш: 'sh',
	щ: 'shch',
	ь: '',
	ю: 'yu',
	я: 'ya'
};

const transliterateToLatin = (value: string) =>
	Array.from(value)
		.map((char) => CYRILLIC_TO_LATIN[char] ?? char)
		.join('');

export const normalizeTag = (rawTag: string) => {
	const normalizedName = rawTag.trim().toLowerCase().replace(/\s+/g, ' ').slice(0, 30);

	if (!normalizedName) return null;

	const latinized = transliterateToLatin(normalizedName)
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '');

	const slug = latinized
		.replace(/[^a-z0-9\s-]/g, '')
		.replace(/\s+/g, '-')
		.replace(/-+/g, '-')
		.replace(/^-|-$/g, '');

	if (!slug) return null;

	return {
		name: normalizedName,
		slug
	};
};

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type WithoutChild<T> = T extends { child?: any } ? Omit<T, 'child'> : T;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type WithoutChildren<T> = T extends { children?: any } ? Omit<T, 'children'> : T;
export type WithoutChildrenOrChild<T> = WithoutChildren<WithoutChild<T>>;
export type WithElementRef<T, U extends HTMLElement = HTMLElement> = T & { ref?: U | null };
