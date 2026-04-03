import Tree from './index.vue'
import { withInstall } from '../../utils/with-install'
import './index.css'

export type { TreeNodeData, TreeProps } from './types'

export const VeTree = withInstall(Tree)

export default VeTree
