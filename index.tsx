// 从 ink-form 引入表单组件与配置类型
import { Form, type FormProps } from 'ink-form'
// 从 ink 引入终端渲染
import { render } from 'ink'
// 引入本 demo 自定义的 multiselect 类型与 manager
import { multiSelectManager, type FormFieldMultiSelect } from './multiselect-manager.js'

// CI 步骤选项：演示 multiselect 的多选能力
const ciStepOptions = [
  { label: '安装依赖 (install)', value: 'install' },
  { label: '静态检查 (lint)', value: 'lint' },
  { label: '单元测试 (test)', value: 'test' },
  { label: '构建产物 (build)', value: 'build' },
  { label: '部署 (deploy)', value: 'deploy' },
]

// 通知渠道选项：第二个 multiselect 字段
const notifyChannelOptions = [
  { label: 'Slack', value: 'slack' },
  { label: '邮件', value: 'email' },
  { label: 'Webhook', value: 'webhook' },
]

// 表单配置：混合内置字段与自定义 multiselect
const pipelineForm: FormProps = {
  form: {
    title: 'CI 流水线配置',
    sections: [
      {
        title: '流水线步骤',
        description: [
          '本页演示 ink-form v2 通过 customManagers 扩展 multiselect。',
          'v2 移除了内置 multiselect，此处用 @inkjs/ui 的 MultiSelect 补回。',
        ],
        fields: [
          {
            type: 'multiselect',
            name: 'steps',
            label: '执行的步骤',
            required: true,
            initialValue: ['install', 'lint', 'test'],
            options: ciStepOptions,
            description: 'Space 多选，Enter 确认字段',
          } satisfies FormFieldMultiSelect as FormFieldMultiSelect,
          {
            type: 'select',
            name: 'defaultBranch',
            label: '默认分支',
            initialValue: 'main',
            options: [
              { label: 'main', value: 'main' },
              { label: 'develop', value: 'develop' },
            ],
          },
        ],
      },
      {
        title: '通知设置',
        fields: [
          {
            type: 'multiselect',
            name: 'notifyChannels',
            label: '失败时通知渠道',
            initialValue: ['slack'],
            options: notifyChannelOptions,
          } satisfies FormFieldMultiSelect as FormFieldMultiSelect,
          {
            type: 'boolean',
            name: 'notifyOnSuccess',
            label: '成功时也通知',
            initialValue: false,
          },
        ],
      },
      {
        title: '说明',
        description: [
          '提交后终端会打印 JSON，steps 与 notifyChannels 均为 string[]。',
          'customManagers 注册见 multiselect-manager.tsx。',
        ],
        fields: [],
      },
    ],
  },
}

// 渲染表单：customManagers 传入 multiselect 处理器
render(
  <Form
    {...pipelineForm}
    customManagers={[multiSelectManager as NonNullable<FormProps['customManagers']>[number]]}
    onSubmit={(values) => {
      console.log('\n流水线配置：')
      console.log(JSON.stringify(values, null, 2))
    }}
  />,
)
