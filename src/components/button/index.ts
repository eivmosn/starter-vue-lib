import Button from './index.vue'
import { withInstall } from '../../utils/with-install'
import './index.css'

export type { ButtonProps, ButtonType } from './types'

export const VeButton = withInstall(Button)

export default VeButton
