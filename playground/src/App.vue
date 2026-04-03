<script setup lang="ts">
import { ref } from 'vue'
import { VeButton, VeInput, VeTree, type TreeNodeData } from '../../src'

const inputValue = ref('Vue Editor')

const treeData: TreeNodeData[] = [
  {
    label: 'src',
    children: [
      {
        label: 'components',
        children: [
          { label: 'button' },
          { label: 'input' },
          { label: 'tree' },
        ],
      },
      { label: 'index.ts' },
    ],
  },
  {
    label: 'playground',
    children: [{ label: 'App.vue' }],
  },
]
</script>

<template>
  <main class="playground">
    <section class="playground__hero">
      <p class="playground__eyebrow">Vue Editor</p>
      <h1>组件库预览</h1>
      <p class="playground__summary">
        在 playground 中直接引用当前源码，快速确认 button、input、tree 的渲染效果。
      </p>
    </section>

    <section class="playground__grid">
      <article class="playground__card">
        <h2>Button</h2>
        <div class="playground__row">
          <VeButton label="默认按钮" />
          <VeButton type="primary" label="主要按钮" />
          <VeButton type="success" label="成功按钮" />
          <VeButton type="danger" label="危险按钮" />
        </div>
      </article>

      <article class="playground__card">
        <h2>Input</h2>
        <VeInput
          v-model="inputValue"
          label="组件名称"
          placeholder="请输入内容"
        />
        <p class="playground__value">当前输入：{{ inputValue }}</p>
      </article>

      <article class="playground__card playground__card--full">
        <h2>Tree</h2>
        <VeTree :data="treeData" />
      </article>
    </section>
  </main>
</template>
