# ink-form 自定义 Multiselect Demo

## 简介

这个 Demo 演示如何在 **ink-form v2** 中补回 multiselect：v2 因 ESM 迁移移除了内置多选，本示例通过 `customManagers` 注册自定义 `FormFieldManager`，并用 `@inkjs/ui` 的 `MultiSelect` 实现交互。

## 快速开始

### 环境要求

- Node.js 20+
- pnpm 9+

### 安装

```bash
pnpm install
```

### 运行

```bash
pnpm start
```

类型检查：

```bash
pnpm run typecheck
```

## 注意事项

- ink-form 2.x 为纯 ESM；本项目 `"type": "module"`，用 `tsx` 直接运行 TypeScript。
- `@inkjs/ui` 的 `MultiSelect` 用 **Space** 切换选中，**Enter** 在 ink-form 里表示「确认当前字段」——因此 manager 里用 `onChange` 同步值，不要用 `onSubmit`，避免和 ink-form 抢 Enter。
- ink-form 内置 `canSubmit` 对 `string[]` 的 required 判断不完整（空数组 `[]` 仍可能通过）；本 Demo 在 `multiselect-manager.tsx` 里用 `onError` 做了补充校验。
- 需在 `<Form customManagers={[multiSelectManager]} />` 中注册 manager，字段才能写 `type: 'multiselect'`。

## 教程

### 1. 背景：为什么 multiselect 没了

ink-form 1.x 内置 `type: 'multiselect'`，2.0 改为纯 ESM 后，旧依赖不支持 ESM，内置实现被删除。官方保留扩展点：自定义 `AbstractFormField` + `FormFieldManager`，通过 `customManagers` 注入。

### 2. Demo 原理

数据流：

```
字段配置 type:'multiselect'
    → getManager 在 customManagers 里找到 MultiSelectFormFieldManager
    → renderField 渲染 @inkjs/ui MultiSelect
    → onChange 同步 string[] 到 ink-form
    → Enter 确认字段 → 最终 onSubmit 拿到 { steps: [...], notifyChannels: [...] }
```

项目只有两个源码文件：

- `multiselect-manager.tsx` — 自定义字段类型与 FormFieldManager
- `index.tsx` — 「CI 流水线配置」示例表单

### 3. 关键代码解读

**定义字段类型**

```tsx
export type FormFieldMultiSelect = AbstractFormField<'multiselect', string[]> & {
  options: Array<{ label?: string; value: string }>
}
```

`type` 决定用哪个 manager；值类型 `string[]` 即提交结果。

**实现 FormFieldManager**

```tsx
export class MultiSelectFormFieldManager implements FormFieldManager<FormFieldMultiSelect> {
  type = 'multiselect' as const
  renderValue = MultiSelectValue   // 折叠态：显示已选 label
  renderField = MultiSelectEditor  // 编辑态：MultiSelect 组件
}
```

**注册到表单**

```tsx
<Form
  customManagers={[multiSelectManager]}
  form={{ sections: [{ fields: [{ type: 'multiselect', name: 'steps', options: [...] }] }] }}
  onSubmit={(values) => console.log(values)}
/>
```

**与 @inkjs/ui 的衔接**

```tsx
<MultiSelect
  options={props.field.options.map(...)}
  defaultValue={current}
  onChange={(selected) => {
    props.onChange(selected)
    validateRequired(props, selected)
  }}
/>
```

### 4. 操作指南

1. 运行 `pnpm start`。
2. 在「执行的步骤」字段按 Enter 进入编辑。
3. 方向键移动，Space 勾选/取消步骤。
4. Enter 确认该字段（必填且未选时会提示错误）。
5. 切换到「通知设置」页签，同样操作 multiselect。
6. 全部填完后提交，终端输出 JSON，例如：

```json
{
  "steps": ["install", "lint", "test"],
  "defaultBranch": "main",
  "notifyChannels": ["slack"],
  "notifyOnSuccess": false
}
```

## 相关链接

- [ink-form](https://www.npmjs.com/package/ink-form)
- [@inkjs/ui MultiSelect 文档](https://github.com/vadimdemedes/ink-ui/blob/main/docs/multi-select.md)
- 同仓库基础 Demo：`typescript-ink-form-demo`（内置字段类型）
