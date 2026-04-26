import type { ParamMatcher } from '@sveltejs/kit';
import { isPublicationPath } from '$lib/publications';

export const match: ParamMatcher = (param) => isPublicationPath(param);
