// 후원용 카카오페이 QR (빌드할 때 SVG 로 만든다. 외부 QR 서비스를 쓰지 않는다)
import QRCode from 'qrcode';
import { KAKAO_PAY_LINK } from '#lib/support.ts';
import type { RequestHandler } from './$types';

export const prerender = true;

export const GET: RequestHandler = async () => {
	const svg = KAKAO_PAY_LINK
		? await QRCode.toString(KAKAO_PAY_LINK, { type: 'svg', margin: 1, width: 200 })
		: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"/>';
	return new Response(svg, { headers: { 'content-type': 'image/svg+xml' } });
};
