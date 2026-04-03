<script setup lang="ts">
import type { TreeNodeData } from './types'

defineOptions({
  name: 'VeTreeNode',
})

defineProps<{
  node: TreeNodeData
  indent: number
}>()
</script>

<template>
  <li class="ve-tree__node">
    <div class="ve-tree__label">{{ node.label }}</div>
    <div
      v-if="node.children?.length"
      class="ve-tree__children"
      :style="{ paddingLeft: `${indent}px` }"
    >
      <ul class="ve-tree__list">
        <TreeNode
          v-for="child in node.children"
          :key="child.label"
          :indent="indent"
          :node="child"
        />
      </ul>
    </div>
  </li>
</template>
