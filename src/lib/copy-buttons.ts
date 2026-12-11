import type { Attachment } from 'svelte/attachments';

/** 코드 블록 복사 버튼 (렌더링된 HTML 안에 있어서 이벤트 위임으로 처리) */
export const copyButtons: Attachment<HTMLElement> = (node) => {
	function onclick(event: MouseEvent) {
		const button = (event.target as HTMLElement).closest('button.copy');
		if (!button) return;
		const code = button.closest('.code-block')?.querySelector('pre')?.textContent ?? '';
		navigator.clipboard.writeText(code).then(
			() => {
				button.textContent = '복사됨';
				setTimeout(() => (button.textContent = '복사'), 1500);
			},
			() => (button.textContent = '복사 실패')
		);
	}
	node.addEventListener('click', onclick);
	return () => node.removeEventListener('click', onclick);
};
