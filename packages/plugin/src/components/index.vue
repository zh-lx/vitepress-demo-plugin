<script lang="ts" setup>
import {
  ref,
  inject,
  watch,
  nextTick,
  computed,
  Ref,
  onUnmounted,
  watchEffect,
  onMounted,
} from 'vue';
import CodeOpenIcon from './icons/code-open.vue';
import CodeCloseIcon from './icons/code-close.vue';
import PlaygroundIcon from './icons/playground.vue';
import CopyIcon from './icons/copy.vue';
import FullscreenIcon from './icons/fullscreen.vue';
import FullscreenExitIcon from './icons/fullscreen-exit.vue';
import FoldIcon from './icons/fold.vue';
import CodeSandboxIcon from './icons/codesandbox.vue';
import StackblitzIcon from './icons/stackblitz.vue';
import GithubIcon from './icons/github.vue';
import GitlabIcon from './icons/gitlab.vue';
import VscodeIcon from './icons/vscode.vue';
import VueLogoIcon from './icons/vue.vue';
import ReactLogoIcon from './icons/react.vue';
import SvelteLogoIcon from './icons/svelte.vue';
import SolidLogoIcon from './icons/solid.vue';
import PreactLogoIcon from './icons/preact.vue';
import HtmlLogoIcon from './icons/html.vue';
import { MessageService } from './message';
import Tooltip from './tooltip/index.vue';
import { useNameSpace } from './utils/namespace';
import { useCodeFold } from './utils/fold';
import { useCodeCopy } from './utils/copy';
import { genHtmlCode } from './utils/template';
import { withPathComment } from './utils/path-comment';
import { ComponentType } from '@/constant/type';
import { Platform } from '@/markdown/preview';
import { codeToHtml } from 'shiki';
import { i18n, initI18nData, observeI18n, unobserveI18n } from '@/locales/i18n';

interface VitepressDemoBoxProps {
  title?: string;
  description?: string;
  reactComponent?: any;
  svelteComponent?: any;
  solidComponent?: any;
  preactComponent?: any;
  vueCode?: string;
  reactCode?: string;
  svelteCode?: string;
  solidCode?: string;
  preactCode?: string;
  htmlCode?: string;
  order: string;
  visible?: boolean;
  select?: ComponentType;
  github?: string;
  gitlab?: string;
  reactCreateElement?: any; // import { createElement as reactCreateElement } from 'react';
  reactCreateRoot?: any; // import { createRoot as reactCreateRoot } from 'react-dom/client';
  svelteMount?: any; // import { mount as svelteMount } from 'svelte';
  svelteUnmount?: any; // import { unmount as svelteUnmount } from 'svelte';
  solidRender?: any; // import { render as solidRender } from 'solid-js/web';
  solidCreateComponent?: any; // import { createComponent as solidCreateComponent } from 'solid-js';
  preactRender?: any; // import { render as preactRender } from 'preact';
  preactCreateElement?: any; // import { createElement as preactCreateElement } from 'preact';
  stackblitz?: string;
  codesandbox?: string;
  scope?: string;
  files: string;
  codePaths?: string;
  absCodePaths?: string;
  editorProtocol?: string;
  lightTheme?: string;
  darkTheme?: string;
  theme?: string;
  locale?: string;
  htmlWriteWay?: 'write' | 'srcdoc';
  background?: string;
  htmlPlayground?: string;
  vuePlayground?: string;
  reactPlayground?: string;
  sveltePlayground?: string;
  solidPlayground?: string;
  preactPlayground?: string;
}

const props = withDefaults(defineProps<VitepressDemoBoxProps>(), {
  title: '标题',
  description: '描述内容',
  visible: true,
  select: ComponentType.VUE,
  order: 'vue,react,svelte,solid,preact,html',
  github: '',
  gitlab: '',
  htmlWriteWay: 'write',
  editorProtocol: 'vscode://file/{file}',
});

const emit = defineEmits(['mount']);
onMounted(() => {
  emit('mount');
  initI18n();
  observeI18n();
  document.addEventListener('fullscreenchange', handleFullscreenChange);
});
onUnmounted(() => {
  unobserveI18n();
  document.removeEventListener('fullscreenchange', handleFullscreenChange);
});

function initI18n() {
  if (props.locale) {
    try {
      initI18nData(JSON.parse(decodeURIComponent(props.locale)));
    } catch (error) {
      console.error(error);
    }
  }
}

const stackblitz = computed<Platform>(() => {
  return JSON.parse(decodeURIComponent(props.stackblitz || '{}'));
});
const codesandbox = computed<Platform>(() => {
  return JSON.parse(decodeURIComponent(props.codesandbox || '{}'));
});

const activeFile = ref<string>('');
const currentFiles = computed<
  Record<string, { code: string; filename: string; absPath?: string }>
>(() => {
  const files = JSON.parse(decodeURIComponent(props.files || '{}'));
  const result = files[type.value];
  if (result && !result[activeFile.value]) {
    activeFile.value = Object.keys(result)?.[0] || '';
  }
  return result;
});

const tabOrders = computed(() => {
  return props.order.split(',').map((item: string) => item.trim());
});
const injectType = inject('coot-code-type', {} as any);
const setInjectType = inject<(type: string) => void>(
  'set-coot-code-type',
  (type: string) => {},
);

const type = ref<ComponentType>(ComponentType.VUE);
function setCodeType(_type: ComponentType) {
  type.value = _type;
  if (typeof setInjectType === 'function') {
    setInjectType(_type);
  }
}
const fileType = computed(() => {
  return type.value === 'react' ||
    type.value === 'solid' ||
    type.value === 'preact'
    ? 'tsx'
    : type.value;
});

const ns = useNameSpace();
const { isCodeFold, setCodeFold } = useCodeFold();
const { clickCopy } = useCodeCopy();

// 入口文件的路径注释数据（key 为语言类型）
const codePathsMap = computed<Record<string, string>>(() => {
  return JSON.parse(decodeURIComponent(props.codePaths || '{}'));
});

const currentCode = computed(() => {
  if (currentFiles.value && currentFiles.value[activeFile.value]) {
    const file = currentFiles.value[activeFile.value];
    // 注释路径直接使用引入文件时书写的原始路径
    return withPathComment(file.code, file.filename, file.filename);
  }
  return withPathComment(
    props[`${type.value}Code` as keyof VitepressDemoBoxProps] as string,
    codePathsMap.value[type.value],
    fileType.value,
  );
});

const demoCode = computed(() => {
  return props[`${type.value}Code` as keyof VitepressDemoBoxProps] as string;
});

const displayCode = ref('');
watchEffect(async () => {
  await updatetDisplayCode();
  updateCodeBlockHeight();
});

async function updatetDisplayCode() {
  displayCode.value = await codeToHtml(currentCode.value || '', {
    lang:
      currentFiles.value[activeFile.value]?.filename.split('.').pop() ||
      fileType.value,
    themes: {
      dark: props.darkTheme || 'github-dark',
      light: props.lightTheme || 'github-light',
    },
  });
}

function updateCodeBlockHeight() {
  setTimeout(() => {
    // 重新计算代码块高度
    if (sourceRef.value && !isCodeFold.value) {
      sourceRef.value.style.height = sourceContentRef.value.scrollHeight + 'px';
    }
  });
}

const tabs = computed<ComponentType[]>(() => {
  return [
    ComponentType.VUE,
    ComponentType.REACT,
    ComponentType.SVELTE,
    ComponentType.SOLID,
    ComponentType.PREACT,
    ComponentType.HTML,
  ]
    .filter((item) => props[`${item}Code` as keyof VitepressDemoBoxProps])
    .sort((a: string, b: string) => {
      return tabOrders.value.indexOf(a) - tabOrders.value.indexOf(b);
    });
});

const tabIcons: Record<string, any> = {
  [ComponentType.VUE]: VueLogoIcon,
  [ComponentType.REACT]: ReactLogoIcon,
  [ComponentType.SVELTE]: SvelteLogoIcon,
  [ComponentType.SOLID]: SolidLogoIcon,
  [ComponentType.PREACT]: PreactLogoIcon,
  [ComponentType.HTML]: HtmlLogoIcon,
};

watch(
  () => (injectType as Ref<ComponentType>)?.value,
  (val: ComponentType) => {
    if (val && props[`${val}Code` as keyof VitepressDemoBoxProps]) {
      type.value = val;
    }
  },
  { immediate: true },
);

const openGithub = () => {
  window.open(props.github, '_blank');
};

const openGitlab = () => {
  window.open(props.gitlab, '_blank');
};

// 入口文件的绝对路径数据，仅开发模式有值（供在 Vscode 中打开）
const absCodePathsMap = computed<Record<string, string>>(() => {
  return JSON.parse(decodeURIComponent(props.absCodePaths || '{}'));
});

// 当前激活文件的绝对路径，仅开发模式有值
const currentAbsPath = computed(() => {
  if (currentFiles.value && currentFiles.value[activeFile.value]) {
    return currentFiles.value[activeFile.value].absPath || '';
  }
  return absCodePathsMap.value[type.value] || '';
});

function openSourceFile() {
  if (currentAbsPath.value) {
    // 按协议模板打开源文件，{file} 替换为绝对路径
    location.href = props.editorProtocol.replace(
      '{file}',
      encodeURI(currentAbsPath.value),
    );
  }
}

watch(
  () => (type as any).value,
  (val: any) => {
    if (!val) {
      return;
    }

    // 副作用
    if (val === 'html') {
      setHTMLWithScript();
    } else if (val === 'react') {
      renderReactComponent();
    } else if (val === 'svelte') {
      renderSvelteComponent();
    } else if (val === 'solid') {
      renderSolidComponent();
    } else if (val === 'preact') {
      renderPreactComponent();
    }
  },
  {
    immediate: true,
  },
);

const clickCodeCopy = async () => {
  const successful = await clickCopy(currentCode.value || '');
  MessageService.open(
    successful ? i18n.value.copySuccess : i18n.value.copyFail,
    successful,
  );
};

const containerRef = ref<HTMLElement>();
const isFullscreen = ref(false);

function toggleFullscreen() {
  if (document.fullscreenElement) {
    document.exitFullscreen();
  } else {
    containerRef.value?.requestFullscreen();
  }
}

function handleFullscreenChange() {
  isFullscreen.value = document.fullscreenElement === containerRef.value;
  // 全屏切换后宽度变化，重新计算代码块高度
  updateCodeBlockHeight();
}

const activePlaygroundContent = computed(() => {
  return props[`${type.value}Playground` as keyof VitepressDemoBoxProps];
});

const openPlayground = () => {
  window.open(activePlaygroundContent.value, '_blank');
};

const htmlContainerRef = ref();
let observer: () => void;
function setHTMLWithScript() {
  nextTick(() => {
    if (!htmlContainerRef.value || !props.htmlCode) {
      return;
    }
    const iframe = htmlContainerRef.value.querySelector('iframe');
    const styles = document.head.querySelectorAll('style');
    const styleLinks = document.head.querySelectorAll('link[as="style"]');
    const fontLinks = document.head.querySelectorAll('link[as="font"]');
    const styleString = Array.from(styles)
      .map((style) => `<style replace="true">${style.innerText}</style>`)
      .join('\n');
    const styleLinkString = Array.from(styleLinks)
      .map((link) => link.outerHTML)
      .join('\n');
    const fontLinkString = Array.from(fontLinks)
      .map((link) => link.outerHTML)
      .join('\n');
    let iframeDocument =
      iframe.contentDocument || iframe.contentWindow.document;
    // 优先使用 iframeDocument.write 写入内容；虽然浏览器不支持，但是不需要异步，交互很丝滑
    if (
      typeof iframeDocument.write === 'function' &&
      props.htmlWriteWay === 'write'
    ) {
      iframeDocument.open();
      iframeDocument.write(
        genHtmlCode({
          code: props.htmlCode || '',
          styles: styleString,
          links: styleLinkString + '\n' + fontLinkString,
        }),
      );
      iframeDocument.close();
    } else {
      iframe.srcdoc = genHtmlCode({
        code: props.htmlCode || '',
        styles: styleString,
        links: styleLinkString + '\n' + fontLinkString,
      });
      iframe.onload = () => {
        iframeDocument =
          iframe.contentDocument || iframe.contentWindow.document;
      };
    }

    // 监听 iframe 高度变化
    const originObserver = (observer = function () {
      requestAnimationFrame(() => {
        const height = iframeDocument.documentElement.offsetHeight + 'px';
        iframe.style.height = height;
        if (htmlContainerRef.value) {
          htmlContainerRef.value.style.height = height;
        }
        if (iframeDocument.documentElement) {
          iframeDocument.documentElement.className =
            document.documentElement.className;
        }
        if (originObserver === observer) {
          observer();
        }
      });
    });
    observer();
  });
}

const reactContainerRef = ref();
let root: any = null;
function renderReactComponent() {
  nextTick(() => {
    if (props.reactComponent && type.value === 'react' && props.reactCode) {
      if (!root) {
        root = props.reactCreateRoot(reactContainerRef.value);
      }
      root.render(props.reactCreateElement(props.reactComponent, {}, null));
    }
  });
}
onUnmounted(() => {
  if (root) {
    root.unmount();
    root = null;
  }
});

const svelteContainerRef = ref();
let svelteInstance: any = null;
let svelteUnmount: ((instance: any) => void) | null = null;
async function renderSvelteComponent() {
  await nextTick();
  if (
    props.svelteComponent &&
    type.value === 'svelte' &&
    props.svelteCode &&
    svelteContainerRef.value
  ) {
    try {
      if (!props.svelteMount || !props.svelteUnmount) {
        return;
      }
      if (svelteInstance && svelteUnmount) {
        svelteUnmount(svelteInstance);
        svelteInstance = null;
      }
      svelteUnmount = props.svelteUnmount;
      svelteInstance = props.svelteMount(props.svelteComponent, {
        target: svelteContainerRef.value,
      });
    } catch (error) {
      console.error(
        '[vitepress-demo-plugin] Failed to mount Svelte component. Please make sure svelte(v5+) is installed.',
        error,
      );
    }
  }
}
onUnmounted(() => {
  if (svelteInstance && svelteUnmount) {
    svelteUnmount(svelteInstance);
    svelteInstance = null;
  }
});

watch(
  () => [svelteContainerRef.value, props.svelteComponent],
  () => {
    if (svelteContainerRef.value && type.value === 'svelte') {
      renderSvelteComponent();
    } else if (!svelteContainerRef.value && svelteInstance && svelteUnmount) {
      svelteUnmount(svelteInstance);
      svelteInstance = null;
    }
  },
  { immediate: true, deep: true },
);

watch(
  () => props.svelteCode,
  (val: string | undefined, prevVal: string | undefined) => {
    if (val && val !== prevVal && svelteInstance) {
      renderSvelteComponent();
    }
  },
  { immediate: true, deep: true },
);

const solidContainerRef = ref();
let solidDispose: (() => void) | null = null;
async function renderSolidComponent() {
  await nextTick();
  if (
    props.solidComponent &&
    type.value === 'solid' &&
    props.solidCode &&
    solidContainerRef.value
  ) {
    try {
      if (!props.solidRender || !props.solidCreateComponent) {
        return;
      }
      if (solidDispose) {
        solidDispose();
        solidDispose = null;
      }
      solidDispose = props.solidRender(
        () => props.solidCreateComponent(props.solidComponent, {}),
        solidContainerRef.value,
      );
    } catch (error) {
      console.error(
        '[vitepress-demo-plugin] Failed to mount Solid component. Please make sure solid-js is installed.',
        error,
      );
    }
  }
}
onUnmounted(() => {
  if (solidDispose) {
    solidDispose();
    solidDispose = null;
  }
});

watch(
  () => [solidContainerRef.value, props.solidComponent],
  () => {
    if (solidContainerRef.value && type.value === 'solid') {
      renderSolidComponent();
    } else if (!solidContainerRef.value && solidDispose) {
      solidDispose();
      solidDispose = null;
    }
  },
  { immediate: true, deep: true },
);

watch(
  () => props.solidCode,
  (val: string | undefined, prevVal: string | undefined) => {
    if (val && val !== prevVal && solidDispose) {
      renderSolidComponent();
    }
  },
  { immediate: true, deep: true },
);

const preactContainerRef = ref();
let preactContainer: HTMLElement | null = null;
async function renderPreactComponent() {
  await nextTick();
  if (
    props.preactComponent &&
    type.value === 'preact' &&
    props.preactCode &&
    props.preactRender &&
    props.preactCreateElement &&
    preactContainerRef.value
  ) {
    preactContainer = preactContainerRef.value;
    props.preactRender(
      props.preactCreateElement(props.preactComponent, {}),
      preactContainer,
    );
  }
}
function unmountPreactComponent() {
  if (props.preactRender && preactContainer) {
    props.preactRender(null, preactContainer);
    preactContainer = null;
  }
}
onUnmounted(unmountPreactComponent);

watch(
  () => [preactContainerRef.value, props.preactComponent],
  () => {
    if (preactContainerRef.value && type.value === 'preact') {
      renderPreactComponent();
    } else if (!preactContainerRef.value) {
      unmountPreactComponent();
    }
  },
  { immediate: true, deep: true },
);

watch(
  () => props.preactCode,
  (val: string | undefined, prevVal: string | undefined) => {
    if (val && val !== prevVal && preactContainerRef.value) {
      renderPreactComponent();
    }
  },
  { immediate: true, deep: true },
);

watch(
  () => [reactContainerRef.value, props.reactComponent],
  (val) => {
    if (reactContainerRef.value) {
      renderReactComponent();
    } else if (root) {
      root.unmount();
      root = null;
    }
  },
  { immediate: true, deep: true },
);

watch(
  () => props.reactCode,
  (val, prevVal) => {
    if (val && val !== prevVal && root) {
      root.render(props.reactCreateElement(props.reactComponent, {}, null));
    }
  },
  { immediate: true, deep: true },
);

watch(
  () => props.select,
  (val: ComponentType) => {
    if (val && props[`${val}Code` as keyof VitepressDemoBoxProps]) {
      type.value = val;
    }
  },
  {
    immediate: true,
  },
);

watch(
  () => tabs.value,
  () => {
    if (!props[`${type.value}Code` as keyof VitepressDemoBoxProps]) {
      type.value = tabs.value[0];
    }
  },
  { immediate: true, deep: true },
);

function handleFileClick(file: string) {
  activeFile.value = file;
  if (sourceRef.value) {
    sourceRef.value.style.height = 'auto';
  }
}

const sourceRef = ref();
const sourceContentRef = ref();
watch(
  () => isCodeFold.value,
  (val) => {
    nextTick(async () => {
      if (sourceRef.value) {
        if (val) {
          sourceRef.value.style.height = 0;
        } else {
          await updatetDisplayCode();
          updateCodeBlockHeight();
        }
      }
    });
  },
);
</script>

<template>
  <div :class="[ns.e('container')]" ref="containerRef">
    <!-- 预览区 -->
    <section
      :class="[ns.bem('preview'), 'vp-raw']"
      :style="{ background: props.background }"
    >
      <slot name="vue" v-if="type === 'vue'"></slot>
      <div ref="htmlContainerRef" v-else-if="type === 'html'">
        <iframe style="width: 100%; height: auto; border: none"></iframe>
      </div>
      <div ref="reactContainerRef" v-else-if="type === 'react'"></div>
      <div ref="svelteContainerRef" v-else-if="type === 'svelte'"></div>
      <div ref="solidContainerRef" v-else-if="type === 'solid'"></div>
      <div ref="preactContainerRef" v-else-if="type === 'preact'"></div>
    </section>
    <!-- 描述及切换 -->
    <section :class="[ns.bem('description')]">
      <div v-if="title" :class="[ns.bem('description', 'title')]">
        <div style="flex-shrink: 0">{{ title }}</div>
      </div>
      <div
        v-if="description"
        :class="[ns.bem('description', 'content')]"
        v-html="description"
      ></div>
      <div
        v-if="props.description || (!props.title && !props.description)"
        :class="[ns.bem('description', 'split-line')]"
      ></div>
      <div :class="[ns.bem('lang-tabs')]" v-if="tabs.length > 1 && visible">
        <div
          v-for="tab in tabs"
          :key="tab"
          :class="[ns.bem('tab'), type === tab && ns.bem('active-tab')]"
          @click="setCodeType?.(tab)"
        >
          <component :is="tabIcons[tab]" :class="ns.bem('tab-icon')" />
          {{ tab }}
        </div>
      </div>
      <div :class="[ns.bem('description', 'handle-btn')]">
        <Tooltip :content="i18n.openInStackblitz" v-if="stackblitz.show">
          <StackblitzIcon
            :code="demoCode"
            :type="type"
            :scope="scope || ''"
            :templates="stackblitz.templates || []"
            :files="currentFiles"
          />
        </Tooltip>
        <Tooltip :content="i18n.openInCodeSandbox" v-if="codesandbox.show">
          <CodeSandboxIcon
            :code="demoCode"
            :type="type"
            :scope="scope || ''"
            :templates="codesandbox.templates || []"
            :files="currentFiles"
          />
        </Tooltip>
        <Tooltip
          :content="i18n.openInPlayground"
          v-if="activePlaygroundContent"
        >
          <PlaygroundIcon @click="openPlayground" />
        </Tooltip>
        <Tooltip :content="i18n.openInGithub" v-if="github">
          <GithubIcon @click="openGithub" />
        </Tooltip>
        <Tooltip :content="i18n.openInGitlab" v-if="gitlab">
          <GitlabIcon @click="openGitlab" />
        </Tooltip>
        <Tooltip :content="i18n.openInVscode" v-if="currentAbsPath">
          <VscodeIcon @click="openSourceFile" />
        </Tooltip>
        <Tooltip :content="i18n.collapseCode" v-if="!isCodeFold">
          <CodeCloseIcon @click="setCodeFold(true)" />
        </Tooltip>
        <Tooltip :content="i18n.expandCode" v-else>
          <CodeOpenIcon @click="setCodeFold(false)" />
        </Tooltip>
        <Tooltip :content="i18n.copyCode">
          <CopyIcon @click="clickCodeCopy" />
        </Tooltip>
        <Tooltip :content="i18n.fullscreen" v-if="!isFullscreen">
          <FullscreenIcon @click="toggleFullscreen" />
        </Tooltip>
        <Tooltip :content="i18n.exitFullscreen" v-else>
          <FullscreenExitIcon @click="toggleFullscreen" />
        </Tooltip>
      </div>
    </section>

    <!-- 代码展示区 -->
    <section :class="[ns.bem('source')]" ref="sourceRef">
      <div ref="sourceContentRef">
        <div
          :class="[ns.bem('file-tabs')]"
          v-if="Object.keys(currentFiles).length"
        >
          <div
            v-for="file in Object.keys(currentFiles)"
            :key="file"
            :class="[
              ns.bem('tab'),
              activeFile === file && ns.bem('active-tab'),
            ]"
            @click="handleFileClick(file)"
          >
            {{ file }}
          </div>
        </div>
        <pre class="language-html"><div v-html="displayCode"></div></pre>
      </div>
    </section>

    <div :class="ns.bem('fold')" v-if="!isCodeFold" @click="setCodeFold(true)">
      <FoldIcon />{{ i18n.collapseCode }}
    </div>
  </div>
</template>

<style lang="scss">
@import './style/var.scss';

html.dark .shiki,
html.dark .shiki span {
  color: var(--shiki-dark) !important;
  font-style: var(--shiki-dark-font-style) !important;
  font-weight: var(--shiki-dark-font-weight) !important;
  text-decoration: var(--shiki-dark-text-decoration) !important;
}

.#{$defaultPrefix}__container > * {
  font-size: 14px;
}

.#{$defaultPrefix}__container {
  div[class*='language-'] {
    margin-top: 0;
    margin-bottom: 0;
    border-radius: 0;
    background: var(--coot-demo-box-code-bg);
  }
}

.#{$defaultPrefix}__container {
  width: 100%;
  border-radius: 4px;
  border: 1px solid var(--coot-demo-box-border);
  margin: 10px 0;

  .#{$defaultPrefix}-preview,
  .#{$defaultPrefix}-description,
  .#{$defaultPrefix}-source {
    width: 100%;
  }
}

.#{$defaultPrefix}__container:fullscreen {
  border: none;
  border-radius: 0;
  margin: 0;
  overflow-y: auto;
  background: var(--vp-c-bg);
  display: flex;
  flex-direction: column;

  // 预览区拉伸填充剩余高度，将工具栏推至屏幕底部；内容超高时保持自身高度正常滚动
  > .#{$defaultPrefix}-preview {
    flex: 1 0 auto;
  }
}

.#{$defaultPrefix}__container > .#{$defaultPrefix}-preview {
  box-sizing: border-box;
  padding: 20px 20px 30px 20px;
  border-radius: 4px 4px 0 0;
  & > p {
    margin: 0;
    padding: 0;
  }
}

.#{$defaultPrefix}__container > .#{$defaultPrefix}-description {
  position: relative;
  &:has(.#{$defaultPrefix}-description__title) {
    border-top: 1px solid var(--coot-demo-box-border);
  }
  .#{$defaultPrefix}-description__title {
    position: absolute;
    top: -12px;
    padding-inline: 8px;
    background: var(--coot-demo-box-title-bg);
    font-weight: 500;
    margin-inline-start: 12px;
    border-radius: 6px 6px 0 0;
  }

  .#{$defaultPrefix}-description__content {
    padding: 20px 20px 8px;
  }

  .#{$defaultPrefix}-description__split-line {
    border-bottom: 1px dashed var(--coot-demo-box-border);
  }

  .#{$defaultPrefix}-description__handle-btn {
    padding-top: 10px;
    padding-bottom: 10px;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    column-gap: 16px;

    svg {
      width: 16px;
      height: 16px;
      cursor: pointer;
    }

    svg:not(:last-of-type) {
      margin-right: 8px;
    }
  }
}

.#{$defaultPrefix}__container > .#{$defaultPrefix}-source {
  transition: all 0.4s ease-in-out;
  overflow: hidden;
  height: 0;

  div[class*='language-'] {
    margin-top: 0 !important;
  }

  .language-html {
    margin: 0;
    overflow-x: auto;

    .shiki {
      background-color: var(--vp-code-block-bg) !important;
    }

    code {
      font-family:
        ui-monospace,
        SFMono-Regular,
        Menlo,
        Monaco,
        Consolas,
        Liberation Mono,
        Courier New,
        monospace;
      padding: 0 24px;
    }
  }
}

.#{$defaultPrefix}__container > .#{$defaultPrefix}-fold {
  position: sticky;
  left: 0;
  bottom: 0;
  right: 0;
  z-index: 10;
  background-color: var(--vp-c-bg);
  display: flex;
  justify-content: center;
  align-items: center;
  line-height: 36px;
  font-size: 12px;
  column-gap: 4px;
  cursor: pointer;
  border-top: 1px solid var(--coot-demo-box-border);
  border-bottom-left-radius: 4px;
  border-bottom-right-radius: 4px;
}

.#{$defaultPrefix}-lang-tabs,
.#{$defaultPrefix}-file-tabs {
  line-height: 36px;
  display: flex;
  justify-content: center;
  column-gap: 16px;
  overflow-x: auto;

  .#{$defaultPrefix}-tab {
    cursor: pointer;
    display: flex;
    align-items: center;
    column-gap: 4px;
  }

  .#{$defaultPrefix}-tab-icon {
    width: 1em;
    height: 1em;
  }

  .#{$defaultPrefix}-active-tab {
    color: #1677ff;
    font-weight: 500;
  }
}

.#{$defaultPrefix}-lang-tabs {
  border-bottom: 1px dashed var(--coot-demo-box-border);
}

.#{$defaultPrefix}-file-tabs {
  border-top: 1px dashed var(--coot-demo-box-border);
}
</style>
