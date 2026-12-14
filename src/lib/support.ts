import { KAKAO_PAY_LINK as link } from '$app/env/public';

/** 카카오페이 송금 링크 (.env 의 KAKAO_PAY_LINK, 없으면 후원 링크를 숨긴다) */
export const KAKAO_PAY_LINK: string | undefined = link;
