export enum ComponentType {
  VUE = 'vue',
  REACT = 'react',
  SVELTE = 'svelte',
  SOLID = 'solid',
  PREACT = 'preact',
  HTML = 'html',
}

export enum PlatformType {
  STACKBLITZ = 'stackblitz',
  CODESANDBOX = 'codesandbox',
}

export interface PlatformTemplate {
  scope: 'global' | 'vue' | 'react' | 'svelte' | 'solid' | 'preact' | 'html' | string;
  files: Record<string, string>;
}

export interface PlatformParams {
  title?: string;
  description?: string;
  code: string;
  type?: ComponentType;
  platform?: PlatformType;
  templates?: PlatformTemplate[];
  scope?: string;
  files?: Record<string, PreviewFile>;
  sourceFiles?: Record<string, string>;
  customFiles?: Record<string, string> | Record<string, { content: string }>;
}

export interface PreviewFile {
  code: string;
  filename: string;
  entry?: boolean;
  path?: string;
  /**
   * @cn 源码文件的绝对路径，仅在开发模式下填充，供在 Vscode 中打开
   * @en The absolute path of the source file, only filled in dev mode for opening in Vscode
   */
  absPath?: string;
}

export const DEFAULT_TITLE = 'vitepress-demo';
export const DEFAULT_DESCRIPTION = 'This is a demo from vitepress-demo-plugin';
