<script setup lang="ts">
import { computed } from 'vue'
import type { ButtonProps } from './types'
import { NButton } from "naive-ui";

defineOptions({
  name: 'VeButton',
})

const props = withDefaults(defineProps<ButtonProps>(), {
  type: 'default',
  nativeType: 'button',
  disabled: false,
})

const classes = computed(() => [
  've-button',
  `ve-button--${props.type}`,
  {
    'is-disabled': props.disabled,
  },
])
</script>

<template>
  <button :class="classes" :disabled="disabled" :type="nativeType">
    <slot>{{ label }}</slot>
  </button>
  <NButton>测试第三方按钮</NButton>
</template>
