<!-- 페이지 제목·설명 (검색 결과와 공유 미리보기에 쓰인다) -->
<script lang="ts">
	import { SITE_DESCRIPTION } from '#lib/site.ts';

	interface Props {
		title: string;
		description?: string;
	}

	let { title, description = SITE_DESCRIPTION }: Props = $props();
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
</svelte:head>
