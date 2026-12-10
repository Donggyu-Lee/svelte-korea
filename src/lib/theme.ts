export type Theme = 'system' | 'light' | 'dark';

export const THEME_STORAGE_KEY = 'theme';

export function readTheme(): Theme {
	const value = localStorage.getItem(THEME_STORAGE_KEY);
	return value === 'light' || value === 'dark' ? value : 'system';
}

export function prefersDark(): boolean {
	return matchMedia('(prefers-color-scheme: dark)').matches;
}

/** <html> 의 dark 클래스 반영 (app.html 초기화 스크립트와 같은 규칙) */
export function applyTheme(theme: Theme) {
	const dark = theme === 'dark' || (theme === 'system' && prefersDark());
	document.documentElement.classList.toggle('dark', dark);
}
