import { dev } from '$app/env';
import { inject } from '@vercel/analytics';

// 모든 페이지를 빌드 시점에 정적 HTML로 생성한다
export const prerender = true;

// Vercel Web Analytics (쿠키를 쓰지 않는 방문 통계). 페이지 이동도 자동으로 기록한다.
// @vercel/analytics/sveltekit 은 Kit 3 에서 없어진 $app/stores 를 써서 일반 inject 를 쓴다.
inject({ mode: dev ? 'development' : 'production', framework: 'sveltekit' });
