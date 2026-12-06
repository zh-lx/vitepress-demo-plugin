export interface LocaleText {
  openInStackblitz: string;
  openInCodeSandbox: string;
  openInGithub: string;
  openInGitlab: string;
  openInVscode: string;
  collapseCode: string;
  expandCode: string;
  copyCode: string;
  copySuccess: string;
  copyFail: string;
  openInPlayground: string;
  fullscreen: string;
  exitFullscreen: string;
}

export type Locale = {
  [key: string]: 'zh-CN' | 'en-US' | LocaleText;
};

export const CN: LocaleText = {
  openInStackblitz: '在 Stackblitz 中打开',
  openInCodeSandbox: '在 Codesandbox 中打开',
  openInGithub: '在 GitHub 中打开',
  openInGitlab: '在 GitLub 中打开',
  openInVscode: '在 Vscode 中打开',
  collapseCode: '收起代码',
  expandCode: '展开代码',
  copyCode: '复制代码',
  copySuccess: '已将代码复制至剪切板！',
  copyFail: '复制失败！',
  openInPlayground: '在 Playground 中打开',
  fullscreen: '全屏',
  exitFullscreen: '退出全屏',
};

export const EN: LocaleText = {
  openInStackblitz: 'Open In Stackblitz',
  openInCodeSandbox: 'Open In Codesandbox',
  openInGithub: 'Open in GitHub',
  openInGitlab: 'Open in GitLab',
  openInVscode: 'Open in Vscode',
  collapseCode: 'Collapse Code',
  expandCode: 'Expand Code',
  copyCode: 'Copy Code',
  copySuccess: 'The code has been copied to the clipboard!',
  copyFail: 'Failed to copy the code!',
  openInPlayground: 'Open in Playground',
  fullscreen: 'Fullscreen',
  exitFullscreen: 'Exit Fullscreen'
};
