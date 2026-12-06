import MarkdownIt from 'markdown-it';
import Token from 'markdown-it/lib/token';
import path from 'node:path';
import {
  composeComponentName,
  createPlaygroundUrls,
  getAbsolutePath,
  injectComponentImportScript,
  parsePreviewAttributes,
  readPreviewFiles,
} from './utils';
import type { DefaultProps, Playground, VitepressDemoBoxConfig } from './utils';

export type {
  CodeFiles,
  DefaultProps,
  Files,
  Platform,
  Playground,
  PlaygroundConfig,
  TabConfig,
  VitepressDemoBoxConfig,
} from './utils';

/**
 * 编译预览组件
 * @param md
 * @param token
 * @param mdFile
 * @param demoDir
 * @returns
 */
export const transformPreview = (
  md: MarkdownIt,
  token: Token,
  mdFile: any,
  config?: VitepressDemoBoxConfig,
) => {
  const {
    demoDir,
    tab = {},
    stackblitz: globalStackblitz = { show: false },
    codesandbox: globalCodesandbox = { show: false },
    playground: globalPlayground = { show: false } as Playground,
  } = config || {};
  let {
    order = 'vue,react,svelte,solid,preact,html',
    visible = true,
    select = (tab.order || 'vue,react,svelte,solid,preact,html').split(',')[0] || 'vue',
  } = tab;
  const attributes = parsePreviewAttributes(token.content);
  const {
    github,
    gitlab,
    scope: scopeValue,
    ssg: ssgValue,
    htmlWriteWay: htmlWriteWayValue,
    background: backgroundValue,
  } = attributes;
  const mdFilePath = mdFile.realPath ?? mdFile.path;
  const dirPath = demoDir || path.dirname(mdFilePath);
  // 仅开发模式下向组件下发源文件的绝对路径（供在 Vscode 中打开）；判断不确定时一律视为非开发模式，避免绝对路径进入构建产物
  const isDev = process.env.NODE_ENV === 'development';

  if (attributes.order) {
    order = attributes.order;
  }
  if (attributes.select) {
    select = attributes.select;
  }
  const stackblitz = {
    ...globalStackblitz,
    show: attributes.stackblitz
      ? attributes.stackblitz === 'true'
      : globalStackblitz.show,
  };
  const codesandbox = {
    ...globalCodesandbox,
    show: attributes.codesandbox
      ? attributes.codesandbox === 'true'
      : globalCodesandbox.show,
  };
  const playground = {
    ...globalPlayground,
    show: attributes.playground
      ? attributes.playground !== 'false'
      : globalPlayground.show,
  };

  const componentProps: DefaultProps = {
    title: attributes.title,
    description: attributes.description,
    vue: attributes.vuePath
      ? path.join(dirPath, attributes.vuePath).replace(/\\/g, '/')
      : '',
    html: attributes.htmlPath
      ? path.join(dirPath, attributes.htmlPath).replace(/\\/g, '/')
      : '',
    react: attributes.reactPath
      ? path.join(dirPath, attributes.reactPath).replace(/\\/g, '/')
      : '',
    svelte: attributes.sveltePath
      ? path.join(dirPath, attributes.sveltePath).replace(/\\/g, '/')
      : '',
    solid: attributes.solidPath
      ? path.join(dirPath, attributes.solidPath).replace(/\\/g, '/')
      : '',
    preact: attributes.preactPath
      ? path.join(dirPath, attributes.preactPath).replace(/\\/g, '/')
      : '',
  };

  const getAbsPath = (demoPath?: string) =>
    getAbsolutePath(demoDir || path.dirname(mdFilePath), demoPath);
  const componentVuePath = componentProps.vue
    ? getAbsPath(attributes.vuePath)
    : '';
  const componentHtmlPath = componentProps.html
    ? getAbsPath(attributes.htmlPath)
    : '';
  const componentReactPath = componentProps.react
    ? getAbsPath(attributes.reactPath)
    : '';
  const componentSveltePath = componentProps.svelte
    ? getAbsPath(attributes.sveltePath)
    : '';
  const componentSolidPath = componentProps.solid
    ? getAbsPath(attributes.solidPath)
    : '';
  const componentPreactPath = componentProps.preact
    ? getAbsPath(attributes.preactPath)
    : '';

  // 组件名
  // eslint-disable-next-line prefer-destructuring
  const absolutePath = path
    .resolve(
      dirPath,
      componentProps.vue ||
        componentProps.react ||
        componentProps.svelte ||
        componentProps.solid ||
        componentProps.preact ||
        componentProps.html ||
        '.',
    )
    .replace(/\\/g, '/');

  const componentName = composeComponentName(absolutePath);
  const reactComponentName = `react${componentName}`;
  const svelteComponentName = `svelte${componentName}`;
  const solidComponentName = `solid${componentName}`;
  const preactComponentName = `preact${componentName}`;

  // 注入 vitepress-demo-plugin 组件和样式
  injectComponentImportScript(
    mdFile,
    'vitepress-demo-plugin/client',
    `{ VitepressDemoBox, VitepressDemoPlaceholder }`,
  );
  injectComponentImportScript(mdFile, 'vitepress-demo-plugin/style.css');
  injectComponentImportScript(mdFile, 'vue', '{ ref, shallowRef, onMounted }');

  // 注入组件导入语句
  if (componentProps.vue) {
    injectComponentImportScript(
      mdFile,
      componentVuePath,
      componentName,
      ssgValue ? undefined : 'dynamicImport',
    );
  }
  if (componentProps.react) {
    injectComponentImportScript(
      mdFile,
      'react',
      '{ createElement as reactCreateElement }',
    );
    injectComponentImportScript(
      mdFile,
      'react-dom/client',
      '{ createRoot as reactCreateRoot }',
    );
    injectComponentImportScript(
      mdFile,
      componentReactPath,
      reactComponentName,
      'dynamicImport',
    );
  }
  if (componentProps.svelte) {
    injectComponentImportScript(
      mdFile,
      'svelte',
      '{ mount as svelteMount, unmount as svelteUnmount }',
    );
    injectComponentImportScript(
      mdFile,
      componentSveltePath,
      svelteComponentName,
      'dynamicImport',
    );
  }
  if (componentProps.solid) {
    injectComponentImportScript(
      mdFile,
      'solid-js/web',
      '{ render as solidRender }',
    );
    injectComponentImportScript(
      mdFile,
      'solid-js',
      '{ createComponent as solidCreateComponent }',
    );
    injectComponentImportScript(
      mdFile,
      componentSolidPath,
      solidComponentName,
      'dynamicImport',
    );
  }
  if (componentProps.preact) {
    injectComponentImportScript(
      mdFile,
      'preact',
      '{ render as preactRender, createElement as preactCreateElement }',
    );
    injectComponentImportScript(
      mdFile,
      componentPreactPath,
      preactComponentName,
      'dynamicImport',
    );
  }

  const placeholderVisibleKey = `__placeholder_visible_key__`;

  // 控制 placeholder 的显示
  injectComponentImportScript(
    mdFile,
    placeholderVisibleKey,
    `const ${placeholderVisibleKey} = ref(true);`,
    'inject',
  );

  // 组件代码，动态引入以便实时更新
  const htmlCodeTempVariable = componentProps.html
    ? `TempCodeHtml${componentName}`
    : `''`;
  const reactCodeTempVariable = componentProps.react
    ? `TempCodeReact${componentName}`
    : `''`;
  const svelteCodeTempVariable = componentProps.svelte
    ? `TempCodeSvelte${componentName}`
    : `''`;
  const solidCodeTempVariable = componentProps.solid
    ? `TempCodeSolid${componentName}`
    : `''`;
  const preactCodeTempVariable = componentProps.preact
    ? `TempCodePreact${componentName}`
    : `''`;
  const vueCodeTempVariable = componentProps.vue
    ? `TempCodeVue${componentName}`
    : `''`;
  if (componentProps.html) {
    injectComponentImportScript(
      mdFile,
      `${componentHtmlPath}?raw`,
      htmlCodeTempVariable,
    );
  }
  if (componentProps.react) {
    injectComponentImportScript(
      mdFile,
      `${componentReactPath}?raw`,
      reactCodeTempVariable,
    );
  }
  if (componentProps.svelte) {
    injectComponentImportScript(
      mdFile,
      `${componentSveltePath}?raw`,
      svelteCodeTempVariable,
    );
  }
  if (componentProps.solid) {
    injectComponentImportScript(
      mdFile,
      `${componentSolidPath}?raw`,
      solidCodeTempVariable,
    );
  }
  if (componentProps.preact) {
    injectComponentImportScript(
      mdFile,
      `${componentPreactPath}?raw`,
      preactCodeTempVariable,
    );
  }
  if (componentProps.vue) {
    injectComponentImportScript(
      mdFile,
      `${componentVuePath}?raw`,
      vueCodeTempVariable,
    );
  }

  const inputFiles = {
    vue: attributes.vueFiles,
    react: attributes.reactFiles,
    svelte: attributes.svelteFiles,
    solid: attributes.solidFiles,
    preact: attributes.preactFiles,
    html: attributes.htmlFiles,
  };
  const componentPaths = {
    vue: componentVuePath,
    react: componentReactPath,
    svelte: componentSveltePath,
    solid: componentSolidPath,
    preact: componentPreactPath,
    html: componentHtmlPath,
  };
  const files = readPreviewFiles(inputFiles, componentPaths, dirPath, isDev);

  // 入口文件的路径注释数据，直接使用 demo 标签属性的原始值
  const codePaths = {
    vue: attributes.vuePath || '',
    react: attributes.reactPath || '',
    svelte: attributes.sveltePath || '',
    solid: attributes.solidPath || '',
    preact: attributes.preactPath || '',
    html: attributes.htmlPath || '',
  };

  // 入口文件的绝对路径，仅开发模式（供在 Vscode 中打开）时下发
  const absCodePaths = {
    vue: isDev && componentProps.vue ? componentVuePath : '',
    react: isDev && componentProps.react ? componentReactPath : '',
    svelte: isDev && componentProps.svelte ? componentSveltePath : '',
    solid: isDev && componentProps.solid ? componentSolidPath : '',
    preact: isDev && componentProps.preact ? componentPreactPath : '',
    html: isDev && componentProps.html ? componentHtmlPath : '',
  };

  // 国际化
  let locale = '';
  if (config?.locale && typeof config.locale === 'object') {
    locale = encodeURIComponent(JSON.stringify(config.locale));
  }

  const {
    html: htmlPlayground,
    vue: vuePlayground,
    react: reactPlayground,
    svelte: sveltePlayground,
    solid: solidPlayground,
    preact: preactPlayground,
  } = createPlaygroundUrls({
    playground,
    playgroundName: attributes.playground,
    scope: scopeValue,
    files,
    inputFiles,
    componentPaths,
    baseDir: dirPath,
  });

  const sourceCode = `
  ${
    ssgValue
      ? ''
      : `<vitepress-demo-placeholder v-show="${placeholderVisibleKey}" />`
  }
  ${ssgValue ? '' : '<ClientOnly>'}
    <vitepress-demo-box 
      title="${componentProps.title}"
      description="${componentProps.description}"
      locale="${locale}"
      select="${select}"
      order="${order}"
      github="${github}"
      gitlab="${gitlab}"
      theme="${config?.theme || ''}"
      lightTheme="${config?.lightTheme || ''}"
      darkTheme="${config?.darkTheme || ''}"
      stackblitz="${encodeURIComponent(JSON.stringify(stackblitz))}"
      codesandbox="${encodeURIComponent(JSON.stringify(codesandbox))}"
      playground="${encodeURIComponent(JSON.stringify(playground))}"
      files="${encodeURIComponent(JSON.stringify(files))}"
      codePaths="${encodeURIComponent(JSON.stringify(codePaths))}"
      absCodePaths="${encodeURIComponent(JSON.stringify(absCodePaths))}"
      editorProtocol="${config?.editorProtocol || 'vscode://file/{file}'}"
      scope="${scopeValue || ''}"
      htmlWriteWay="${htmlWriteWayValue}"
      background="${backgroundValue}"
      htmlPlayground="${htmlPlayground}"
      vuePlayground="${vuePlayground}"
      reactPlayground="${reactPlayground}"
      sveltePlayground="${sveltePlayground}"
      solidPlayground="${solidPlayground}"
      preactPlayground="${preactPlayground}"
      :visible="!!${visible}"
      @mount="() => { ${placeholderVisibleKey} = false; }"
      ${
        componentProps.html
          ? `
            :htmlCode="${htmlCodeTempVariable}"
            `
          : ''
      }
      ${
        componentProps.vue
          ? `
            :vueCode="${vueCodeTempVariable}"
            `
          : ''
      }
      ${
        componentProps.react
          ? `
            :reactCode="${reactCodeTempVariable}"
            :reactComponent="${reactComponentName}"
            :reactCreateRoot="reactCreateRoot"
            :reactCreateElement="reactCreateElement"
            `
          : ''
      }
      ${
        componentProps.svelte
          ? `
            :svelteCode="${svelteCodeTempVariable}"
            :svelteComponent="${svelteComponentName}"
            :svelteMount="svelteMount"
            :svelteUnmount="svelteUnmount"
            `
          : ''
      }
      ${
        componentProps.solid
          ? `
            :solidCode="${solidCodeTempVariable}"
            :solidComponent="${solidComponentName}"
            :solidRender="solidRender"
            :solidCreateComponent="solidCreateComponent"
            `
          : ''
      }
      ${
        componentProps.preact
          ? `
            :preactCode="${preactCodeTempVariable}"
            :preactComponent="${preactComponentName}"
            :preactRender="preactRender"
            :preactCreateElement="preactCreateElement"
            `
          : ''
      }
      >
      ${
        componentProps.vue
          ? `
            <template v-if="${componentName}" #vue>
              <${componentName}></${componentName}>
            </template>
            `
          : ''
      }
    </vitepress-demo-box>
  ${ssgValue ? '' : '</ClientOnly>'}`.trim();

  return sourceCode;
};
