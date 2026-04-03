export type ButtonType = 'default' | 'primary' | 'success' | 'danger'

export interface ButtonProps {
  label?: string
  type?: ButtonType
  nativeType?: 'button' | 'submit' | 'reset'
  disabled?: boolean
}
