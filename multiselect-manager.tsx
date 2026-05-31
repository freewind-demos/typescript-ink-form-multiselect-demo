// 从 ink 引入布局与提示文本组件
import { Box, Text } from 'ink'
// 从 @inkjs/ui 引入 ESM 兼容的多选组件（ink-form v2 内置 multiselect 被移除后的替代）
import { MultiSelect } from '@inkjs/ui'
// 从 ink-form 引入自定义字段所需的类型
import type {
  AbstractFormField,
  FormFieldManager,
  FormFieldValueRendererProps,
  SpecificFormFieldRendererProps,
} from 'ink-form'

// 自定义 multiselect 字段：type 为 'multiselect'，值为 string[]
export type FormFieldMultiSelect = AbstractFormField<'multiselect', string[]> & {
  // 可选项列表，与内置 select 字段结构一致
  options: Array<{ label?: string; value: string }>
}

// 根据 value 数组解析出对应的人类可读 label
const labelsForValues = (
  values: string[] | undefined,
  options: FormFieldMultiSelect['options'],
): string[] => {
  // 无选中项时返回空数组
  if (!values?.length) return []
  // 逐个 value 查 label，找不到则回退显示 value 本身
  return values.map((value) => options.find((option) => option.value === value)?.label ?? value)
}

// 校验 required：ink-form 内置 canSubmit 对空数组判断不完整，这里在 manager 层补校验
const validateRequired = (
  props: SpecificFormFieldRendererProps<FormFieldMultiSelect>,
  selected: string[],
): void => {
  // 非必填字段无需校验
  if (!props.field.required) return
  // 至少选一项，否则阻止 Enter 保存并提示
  if (selected.length === 0) {
    props.onError('至少选择一项')
    return
  }
  // 校验通过则清除错误
  props.onClearError()
}

// 折叠态：展示已选 label，逗号分隔
const MultiSelectValue: React.FC<FormFieldValueRendererProps<FormFieldMultiSelect>> = ({
  value,
  field,
}) => {
  // 解析 label 列表
  const labels = labelsForValues(value, field.options)
  // 未选择时的占位文案
  if (labels.length === 0) return <>（未选择）</>
  // 有选择时拼接展示
  return <>{labels.join(', ')}</>
}

// 编辑态：MultiSelect 交互区
const MultiSelectEditor: React.FC<SpecificFormFieldRendererProps<FormFieldMultiSelect>> = (
  props,
) => {
  // 当前编辑中的选中值，优先 props.value，其次 initialValue，默认空数组
  const current = props.value ?? props.field.initialValue ?? []

  return (
    <Box borderStyle="round" width="100%" flexDirection="column" paddingX={1}>
      <MultiSelect
        // 选项格式转为 @inkjs/ui 所需结构
        options={props.field.options.map((option) => ({
          label: option.label ?? option.value,
          value: option.value,
        }))}
        // 非受控初始值，与 ink-form 进入编辑态时的 value 对齐
        defaultValue={current}
        // 每次 Space 切换选中时同步到 ink-form 内部 state
        onChange={(selected) => {
          props.onChange(selected)
          validateRequired(props, selected)
        }}
      />
      <Text dimColor>Space 切换选项，Enter 确认此字段，Esc 取消</Text>
    </Box>
  )
}

// FormFieldManager 实现：把 multiselect 类型接入 ink-form
export class MultiSelectFormFieldManager implements FormFieldManager<FormFieldMultiSelect> {
  // type 必须与字段定义里的 type: 'multiselect' 一致
  type = 'multiselect' as const

  // 折叠时如何渲染值
  renderValue = MultiSelectValue

  // 展开编辑时如何渲染输入控件
  renderField = MultiSelectEditor
}

// 导出单例，供 Form 的 customManagers 注册
export const multiSelectManager = new MultiSelectFormFieldManager()
