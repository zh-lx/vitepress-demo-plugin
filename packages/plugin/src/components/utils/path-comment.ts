// 文件扩展名对应的单行注释包裹符，未映射的类型（如 json）不注入注释
const COMMENT_WRAPS: Record<string, [string, string]> = {
  html: ['<!-- ', ' -->'],
  vue: ['<!-- ', ' -->'],
  svelte: ['<!-- ', ' -->'],
  md: ['<!-- ', ' -->'],
  ts: ['// ', ''],
  tsx: ['// ', ''],
  js: ['// ', ''],
  jsx: ['// ', ''],
  mjs: ['// ', ''],
  css: ['/* ', ' */'],
  scss: ['/* ', ' */'],
  less: ['/* ', ' */'],
};

/**
 * 在源码前注入一行注释展示源码文件的引入路径
 * @param code 源码内容
 * @param srcPath 引入源码文件时书写的路径
 * @param lang 文件名或语言类型（取其扩展名）
 * @returns 注入注释后的源码，源码为空、路径缺失或类型未映射时返回原源码
 */
export const withPathComment = (
  code: string,
  srcPath?: string,
  lang?: string,
): string => {
  if (!code || !srcPath) {
    return code || '';
  }
  const ext = (lang || '').split('.').pop()?.toLowerCase() || '';
  const wrap = COMMENT_WRAPS[ext];
  if (!wrap) {
    return code;
  }
  return `${wrap[0]}${srcPath}${wrap[1]}\n${code}`;
};
