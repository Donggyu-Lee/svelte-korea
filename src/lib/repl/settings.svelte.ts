/** 튜토리얼 편집기 설정 (브라우저에 저장) */

const AUTO_KEY = 'repl-auto-run';

class AutoRun {
	/** 입력이 멈추면 자동으로 실행할지 */
	#value = $state(
		typeof localStorage === 'undefined' ? true : localStorage.getItem(AUTO_KEY) !== '0'
	);

	get current() {
		return this.#value;
	}

	set current(value: boolean) {
		this.#value = value;
		localStorage.setItem(AUTO_KEY, value ? '1' : '0');
	}
}

export const autoRun = new AutoRun();
