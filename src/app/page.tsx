/* eslint-disable @typescript-eslint/no-explicit-any, react-hooks/exhaustive-deps, no-console */

import { Suspense } from 'react';
import { headers } from 'next/headers';

import HomeClient from '@/components/HomeClient';
import { DoubanItem } from '@/lib/types';

export const dynamic = 'force-dynamic';

async function fetchJson<T>(url: string): Promise<T> {
	const res = await fetch(url, { cache: 'force-cache', next: { revalidate: 1800 } });
	if (!res.ok) throw new Error(`请求失败: ${res.status}`);
	return (await res.json()) as T;
}

export default async function Home() {
	const hdrs = headers();
	const host = hdrs.get('host');
	const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http';
	const base = process.env.NEXT_PUBLIC_BASE_URL || (host ? `${protocol}://${host}` : '');

	const moviesUrl = `${base}/api/douban/categories?kind=movie&category=%E7%83%AD%E9%97%A8&type=%E5%85%A8%E9%83%A8&limit=12&start=0`;
	const tvUrl = `${base}/api/douban/categories?kind=tv&category=tv&type=tv&limit=12&start=0`;
	const varietyUrl = `${base}/api/douban/categories?kind=tv&category=show&type=show&limit=12&start=0`;

	const [moviesRes, tvRes, varietyRes] = await Promise.all([
		fetchJson<{ code: number; list: DoubanItem[] }>(moviesUrl),
		fetchJson<{ code: number; list: DoubanItem[] }>(tvUrl),
		fetchJson<{ code: number; list: DoubanItem[] }>(varietyUrl),
	]);

	const initialHotMovies = moviesRes?.list ?? [];
	const initialHotTvShows = tvRes?.list ?? [];
	const initialHotVarietyShows = varietyRes?.list ?? [];

	return (
		<Suspense>
			<HomeClient
				initialHotMovies={initialHotMovies}
				initialHotTvShows={initialHotTvShows}
				initialHotVarietyShows={initialHotVarietyShows}
			/>
		</Suspense>
	);
}
