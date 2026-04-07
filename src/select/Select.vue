<script setup lang="ts">
import { NSelect } from 'naive-ui'

const options = [
  {
    label: '测试',
    value: '1',
  },
  {
    label: '测绘',
    value: '2',
  },
  {
    label: '城市',
    value: 'coity',
  },
]

const showHeader = true
</script>

<template>
  <NSelect :options="options" multiple>
    <template v-if="showHeader" #header>
      <div>123</div>
    </template>
  </NSelect>
</template>
