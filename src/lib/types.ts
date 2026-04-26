export interface Article {
	id: string;
	title: string;
	description: string;
	image_url?: string;
	image_alt?: string;
	tags?: string[];
	created_at: string;
	md_content: string;
	html_content?: string;
}

export interface Recipe {
	id: string;
	title: string;
	description: string;
	image_url?: string;
	image_alt?: string;
	tags?: string[];
	created_at: string;
	md_content: string;
	html_content?: string;
}

export interface Guide {
	id: string;
	title: string;
	description: string;
	image_url?: string;
	image_alt?: string;
	tags?: string[];
	created_at: string;
	md_content: string;
	html_content?: string;
}

export interface Tag {
	text: string;
	slug: string;
	size: number;
}

export interface Word {
	text?: string;
	slug?: string;
	size?: number;
	x?: number;
	y?: number;
	rotate?: number;
}

export interface TagRow {
	text: string;
	slug: string;
	total_count: number;
}
