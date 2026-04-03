export interface TreeNodeData {
  label: string
  children?: TreeNodeData[]
}

export interface TreeProps {
  data?: TreeNodeData[]
  indent?: number
}
