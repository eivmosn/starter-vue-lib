<script setup lang="ts">
import TreeNode from './tree-node.vue'
import type { TreeProps } from './types'

defineOptions({
  name: 'VeTree',
})

const props = withDefaults(defineProps<TreeProps>(), {
  data: () => [],
  indent: 16,
})
</script>

<template>
  <div class="ve-tree">
    <ul class="ve-tree__list">
      <TreeNode
        v-for="node in props.data"
        :key="node.label"
        :indent="props.indent"
        :node="node"
      />
    </ul>
  </div>
</template>
