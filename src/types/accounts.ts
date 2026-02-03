export type AccountType = 'LDAP' | 'LOCAL'

export type LabelTag = {
  text: string
}

export type Account = {
  id: string
  labels: LabelTag[]
  type: AccountType
  login: string
  password: string | null
}

export type FieldErrors = {
  labels: boolean
  login: boolean
  password: boolean
}

export type RowState = {
  id: string
  labelInput: string
  type: AccountType
  login: string
  password: string
  persisted: boolean
  errors: FieldErrors
}

export type TypeOption = {
  label: string
  value: AccountType
}

export type ErrorField = keyof FieldErrors

export type ValidationResult = {
  labelsOk: boolean
  loginOk: boolean
  passwordOk: boolean
}
