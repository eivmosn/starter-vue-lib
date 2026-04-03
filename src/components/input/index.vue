<script setup lang="ts">
import type { InputProps } from './types'

defineOptions({
  name: 'VeInput',
})

const props = withDefaults(defineProps<InputProps>(), {
  modelValue: '',
  placeholder: '',
  disabled: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

function handleInput(event: Event) {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.value)
}
</script>

<template>
  <label class="ve-input">
    <span v-if="label" class="ve-input__label">{{ label }}</span>
    <input
      class="ve-input__control"
      :disabled="disabled"
      :placeholder="placeholder"
      :value="props.modelValue"
      @input="handleInput"
    />
  </label>
</template>
