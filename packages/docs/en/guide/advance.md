# Advanced Configuration

## Specify Directory

If your demo file and your `.md` file are not in the same directory, the relative path to reference the demo may be long. You can specify the directory where the demo is located through the `demoDir` property to simplify the import path.

For example, the following directory structure:

```
docs
├─ .vitepress
│  └─ config.ts
├─ guide
│  └─ start.md
└─ demos
   ├─ base
   |  └─ demo.html
   ├─ demo.tsx
   └─ demo.vue
```

Add following code into `config.ts`：

```ts
import { defineConfig } from 'vitepress';
import { vitepressDemoPlugin } from 'vitepress-demo-plugin/markdown';
import path from 'node:path';

export default defineConfig({
  // other configs...
  markdown: {
    config(md) {
      md.use(vitepressDemoPlugin, {
        demoDir: path.resolve(__dirname, '../demos'), // [!code ++]
      });
    },
  },
});
```

### Before Configuring The Specified Directory

Before configuring the specified directory, in `start.md`, we import demo via a relative path:

```html
<demo
  vue="../demos/demo.vue"
  react="../demos/demo.tsx"
  html="../demos/base/demo.html"
/>
```

### After Configuring The Specified Directory

After configuring the specified directory, in `start.md`, we can simplify the import path to:

```html
<demo vue="demo.vue" react="demo.tsx" html="base/demo.html" />
```

## Custom Demo Container Background

You can specify the background color of the demo container through the `background` attribute.

```html
<demo vue="demo.vue" background="#f0ffff" />
```

<demo vue="demo.vue" background="#f0ffff" />

## Display Order And Default Selection

### Local Configuration

When multiple syntaxes are displayed in a `<demo />` component, the default display order is `vue,react,svelte,solid,preact,html` and the first syntax in the display order is selected by default.

You can specify the display order of demos through the `order` attribute, and specify the default selected demo through the `select` attribute.

```html
<demo
  vue="../demos/demo.vue"
  react="../demos/demo.tsx"
  html="../demos/demo.html"
  order="html,react,vue"
  select="react"
/>
```

The corresponding rendering result is as follows:

<demo
  vue="demo.vue"
  react="demo.tsx"
  html="demo.html"
  order="html,react,vue"
  select="react"
/>

### Global Configuration

If you want to make it effective for the global `<demo />` component, add the `tabs` configuration in `.vitepress/config.ts`, for example:

```ts
import { defineConfig } from 'vitepress';
import { vitepressDemoPlugin } from 'vitepress-demo-plugin/markdown';
import path from 'node:path';

export default defineConfig({
  // other configs...
  markdown: {
    config(md) {
      md.use(vitepressDemoPlugin, {
        demoDir: path.resolve(__dirname, '../demos'),
        tabs: {
          // [!code ++]
          order: 'html,react,vue', // [!code ++]
          select: 'react', // [!code ++]
        }, // [!code ++]
      });
    },
  },
});
```

## Display Multiple Files Code

### Array

If your demo contains multiple files, you can use the `vueFiles/reactFiles/svelteFiles/solidFiles/preactFiles/htmlFiles` property to specify the files and codes of the corresponding type of demo to be displayed. For example:

```html
<demo
  vue="../demos/multiple.vue"
  :vueFiles="['../demos/multiple.vue', '../demos/constant/students.ts']"
/>
```

The corresponding rendering result is as follows:

<demo
  vue="../demos/multiple.vue"
  :vueFiles="['../demos/multiple.vue', '../demos/constant/students.ts']"
/>

### Object

You can also specify file names by passing an `Object` to the `vueFiles/reactFiles/svelteFiles/solidFiles/preactFiles/htmlFiles` property. For example, if you only want to display each file's `basename` without its directory hierarchy, you can do it as follows:

```html
<demo
  vue="../demos/multiple.vue"
  :vueFiles="{
    'multiple.vue': '../demos/multiple.vue',
    'students.ts': '../demos/constant/students.ts',
  }"
/>
```

The corresponding rendering result is as follows:

<demo
  vue="../demos/multiple.vue"
  :vueFiles="{
    'multiple.vue': '../demos/multiple.vue',
    'students.ts': '../demos/constant/students.ts',
  }"
/>

### Custom

You can also use the `vueFiles/reactFiles/svelteFiles/solidFiles/preactFiles/htmlFiles` property to completely customize the files and code to be displayed. For example, if you want to display two formats of a code, `typescript` and `javascript`, you can do it as follows:

```html
<demo
  react="../demos/demo.tsx"
  :reactFiles="{
    'Typescript': '../demos/demo.tsx',
    'Javascript': '../demos/demo.jsx',
  }"
/>
```

The corresponding rendering result is as follows:

<demo
  react="../demos/demo.tsx"
  :reactFiles="{
    'Typescript': '../demos/demo.tsx',
    'Javascript': '../demos/demo.jsx',
  }"
/>

### 🚨 Notice

`vitepress-demo-plugin` internally treats `vueFiles/reactFiles/svelteFiles/solidFiles/preactFiles/htmlFiles` as a string of type `string[] | Record<string, string>`, so you can only declare its value directly, and cannot replace it by referencing variables.

- ❌ Wrong

  ```html
  const vueFiles = ['../demos/multiple.vue', '../demos/constant/students.ts'];

  <demo vue="../demos/multiple.vue" :vueFiles="vueFiles" />
  ```

- ✅ Right

  ```html
  <demo
    vue="../demos/multiple.vue"
    :vueFiles="['../demos/multiple.vue', '../demos/constant/students.ts']"
  />
  ```

## HTML Local Resource References

To reference local resources via links in HTML tags, you need to place the resource files in the `public` directory and reference them using absolute paths. Here's an example from [demo-link.html](https://github.com/zh-lx/vitepress-demo-plugin/blob/main/packages/docs/demos/demo-link.html):

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Demo With Style Link</title>
    <!-- Reference local resources from the public directory using absolute path -->
    <link rel="stylesheet" href="/style.css" />
  </head>
  <body>
    <div class="title">Html demo with style link</div>
  </body>
</html>
```

The correct resource structure should be:

```
my-docs
├── demos
│   └── demo-link.html
└── public
    └── style.css
```

<demo html="demo-link.html" />

## Write Html Way

For html type of demo, `vitepress-demo-plugin` has two ways to write the code, you can specify the way through the `htmlWriteWay` property:

- `write` way: use `document.write` to write the html content, this way is more smooth, can avoid the problem of flashing when switching code in multiple demo mode.
- `srcdoc` way: use `iframe.srcdoc` to write the html content, can avoid the console warning problem caused by the deprecation of `document.write`.


Example:

```html
<demo html="demo.html" htmlWriteWay="srcdoc" />
```

## Style Isolation

::: tip Tip
Style isolation is based on [raw](https://vitepress.dev/zh/guide/markdown#raw) provided by `vitepress` itself, but `vitepress-demo-plugin` has added `vp-raw` class name to `demo`, so you don't need to manually add `::: raw` or `vp-raw` class name, otherwise it will affect the style of the code block.
:::

Some built-in CSS styles of vitepress may affect the display of demo. You can refer to the following methods to achieve style isolation:

1. Install `postcss`:

```shell
npm install postcss -D
# or
yarn add postcss -D
# or
pnpm add postcss -D
```

2. Create a `postcss.config.mjs` file in the project root directory and add the following content:

```js
import { postcssIsolateStyles } from 'vitepress';

export default {
  plugins: [
    postcssIsolateStyles({
      includeFiles: [/vp-doc\.css/, /base\.css/],
    }),
  ],
};
```

Taking the `table` component of `element-plus` as an example, the rendering result is as follows:

<demo vue="element-table.vue" scope="element" />

## Code Theme

The code block display of `vitepress-demo-plugin` is based on [Shiki](https://shiki.style/), so you can use all themes supported by `Shiki`. For a list of themes, please refer to the [Shiki - Bundled Themes](https://shiki.style/themes#bundled-themes).

You can specify the code block themes in light mode and dark mode respectively through `lightTheme` (default is `github-light`) and `darkTheme` (default is `github-dark`). Add the following code in `config.ts`:

```ts
import { defineConfig } from 'vitepress';
import { vitepressDemoPlugin } from 'vitepress-demo-plugin/markdown';
import path from 'node:path';

export default defineConfig({
  // other configs...
  markdown: {
    config(md) {
      md.use(vitepressDemoPlugin, {
        lightTheme: 'github-light', // [!code ++]
        darkTheme: 'github-dark', // [!code ++]
      });
    },
  },
});
```

## Source Code Path Comment

When expanding the code, `vitepress-demo-plugin` will automatically inject a comment at the very beginning of the code, displaying the path written in the `vue/react/svelte/solid/preact/html` attribute when the source file is imported, making it easy for readers to locate the demo source code:

<demo vue="demo.vue" />

In multiple files mode, the code displayed in each file tab will be injected with the import path of its own file.

## Open in Vscode

When running the docs site locally (e.g. `docs:dev` with `NODE_ENV` set to `development`), a Vscode icon button will be displayed in the demo toolbar. Clicking it will open the currently displayed demo source file in your locally installed Vscode via the `vscode://file/` protocol, making it easy to locate and edit the source code while writing docs:

<demo vue="demo.vue" />

In multiple files mode, the opened file corresponds to the currently active file tab.

### Custom Open Protocol

By default, the source file is opened in Vscode via the `vscode://file/` protocol. You can also customize the protocol template through the `editorProtocol` option, where `{file}` in the template will be replaced with the absolute path of the source file. For example, to open with Cursor or JetBrains editors:

```ts
import { defineConfig } from 'vitepress';
import { vitepressDemoPlugin } from 'vitepress-demo-plugin/markdown';

export default defineConfig({
  // other configs...
  markdown: {
    config(md) {
      md.use(vitepressDemoPlugin, {
        editorProtocol: 'cursor://file/{file}', // [!code ++]
        // or JetBrains: 'jetbrains://idea/open?file={file}' // [!code ++]
      });
    },
  },
});
```

::: tip Note
This button is only displayed in dev mode. When running `docs:build`, the absolute paths of source files will not be included in the output, and the button will not be displayed on the deployed docs site, so the directory structure of the build machine will not be leaked.
:::

## Internationalization

You can configure the internationalization text of the code display component through the `locale` parameter. `locale` is a key-value pair object, where the `key` corresponds to the `lang` attribute configured in your `vitepress` multilingual settings, and the `value` can be either `'zh-CN' | 'en-US' | LocaleText`.

Example:

```ts
import { defineConfig } from 'vitepress';
import { vitepressDemoPlugin } from 'vitepress-demo-plugin/markdown';
import path from 'node:path';

export default defineConfig({
  // other configs...
  locales: {
    root: {
      lang: 'zh',
      // ...other config
    },
    en: {
      lang: 'en-US',
      // ...other config
    },
    ja: {
      lang: 'ja',
      // ...other config
    },
  },
  markdown: {
    config(md) {
      md.use(vitepressDemoPlugin, {
        // key corresponds to the lang above
        locale: {
          zh: 'zh-CN', // zh-CN represents using built-in Chinese text
          'en-US': 'en-US', // en-US represents using built-in English text
          // Customize other languages:
          ja: {
            openInStackblitz: 'Stackblitz で開く',
            openInCodeSandbox: 'Codesandbox で開く',
            openInGithub: 'GitHub で開く',
            openInGitlab: 'GitLab で開く',
            collapseCode: 'コードを折りたたむ',
            expandCode: 'コードを展開する',
            copyCode: 'コードをコピーする',
          },
        },
      });
    },
  },
});
```

For the `LocaleText` type definition that needs to be configured, please refer to [text.ts](https://github.com/zh-lx/vitepress-demo-plugin/blob/main/packages/plugin/src/locales/text.ts)
