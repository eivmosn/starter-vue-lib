<script setup lang="ts">
import { XIconPicker } from '../../src/icon-picker'
import { NSelect } from '../../src/select'
</script>

<template>
  <main class="playground">
    <section class="playground__hero">
      <h1>预览</h1>
      <p class="playground__summary">
        在 playground 中直接引用当前源码，快速确认 button、input、tree 的渲染效果。
      </p>
    </section>

    <section class="playground__grid">
      <article class="playground__card">
        <h2>Select</h2>
        <div class="playground__row">
          <NSelect />
        </div>
      </article>
      <article class="playground__card">
        <h2>图标选择</h2>
        <div class="playground__row">
          <XIconPicker />
        </div>
      </article>
    </section>
  </main>
</template>
