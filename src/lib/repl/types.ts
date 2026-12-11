export interface ReplFile {
	/** 프로젝트 기준 경로 (예: src/lib/App.svelte) */
	name: string;
	contents: string;
}

export interface CompileRequest {
	id: number;
	files: ReplFile[];
}

export type CompileResponse =
	| { id: number; code: string; error?: undefined }
	| { id: number; code?: undefined; error: { message: string; file?: string; line?: number } };
