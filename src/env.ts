// 환경 변수 선언 (https://svelte.dev/docs/kit/environment-variables)
import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	KAKAO_PAY_LINK: {
		public: true,
		static: true,
		description:
			'후원용 카카오페이 송금 링크 (https://qr.kakaopay.com/...). 없으면 후원 링크를 숨긴다',
		schema: (value) => value || undefined
	}
});
