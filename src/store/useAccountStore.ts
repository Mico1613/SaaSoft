import { reactive, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { useStorage } from '@vueuse/core'
import type { Account, AccountType, LabelTag } from '@/types/accounts'

import type {
  ErrorField,
  FieldErrors,
  RowState,
  TypeOption,
  ValidationResult,
} from '@/types/accounts'

const STORAGE_KEY = 'saasoft.accounts'

const createErrors = (): FieldErrors => ({
  labels: false,
  login: false,
  password: false,
})

const labelsToString = (labels: LabelTag[]) =>
  labels.map((item) => item.text).join('; ')

const parseLabels = (value: string): LabelTag[] =>
  value
    .split(';')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((text) => ({ text }))

const toRow = (account: Account): RowState => ({
  id: account.id,
  labelInput: labelsToString(account.labels),
  type: account.type,
  login: account.login,
  password: account.password ?? '',
  persisted: true,
})

export const useAccountStore = defineStore('accountStore', () => {
  const accounts = useStorage<Account[]>(STORAGE_KEY, [])
  const rows = ref<RowState[]>([])
  const errors = reactive<Record<string, FieldErrors>>({})

  const typeOptions: TypeOption[] = [
    { label: 'Локальная', value: 'LOCAL' },
    { label: 'LDAP', value: 'LDAP' },
  ]

  const ensureErrors = (id: string) => {
    if (!errors[id]) {
      errors[id] = createErrors()
    }
    return errors[id] as FieldErrors
  }

  const insertAccount = (account: Account) => {
    const index = accounts.value.findIndex((item) => item.id === account.id)
    if (index === -1) {
      accounts.value.push(account)
      return
    }
    accounts.value[index] = account
  }

  const removeAccount = (id: string) => {
    accounts.value = accounts.value.filter((item) => item.id !== id)
  }

  const syncRowsWithStore = (current: Account[]) => {
    const ids = new Set(current.map((account) => account.id))
    current.forEach((account) => {
      if (!rows.value.find((row) => row.id === account.id)) {
        rows.value.push(toRow(account))
        ensureErrors(account.id)
        return
      }
      const row = rows.value.find((item) => item.id === account.id)
      if (row && row.persisted) {
        row.labelInput = labelsToString(account.labels)
        row.type = account.type
        row.login = account.login
        row.password = account.password ?? ''
      }
    })
    rows.value = rows.value.filter((row) => !row.persisted || ids.has(row.id))
  }

  watch(
    accounts,
    (value) => {
      syncRowsWithStore(value)
    },
    { immediate: true },
  )

  const addRow = () => {
    const id = crypto.randomUUID()
    rows.value.push({
      id,
      labelInput: '',
      type: 'LOCAL',
      login: '',
      password: '',
      persisted: false,
    })
    ensureErrors(id)
  }

  const getRowById = (id: string) => rows.value.find((row) => row.id === id)

  const updateRow = (id: string, patch: Partial<RowState>) => {
    const index = rows.value.findIndex((row) => row.id === id)
    if (index === -1) {
      return
    }
    const current = rows.value[index]
    if (!current) {
      return
    }
    rows.value[index] = { ...current, ...patch }
    const currentErrors = ensureErrors(id)
    if (patch.labelInput !== undefined) {
      currentErrors.labels = false
    }
    if (patch.login !== undefined) {
      currentErrors.login = false
    }
    if (patch.password !== undefined) {
      currentErrors.password = false
    }
  }

  const removeRowById = (id: string) => {
    const row = getRowById(id)
    if (!row) {
      return
    }
    rows.value = rows.value.filter((item) => item.id !== row.id)
    if (row.persisted) {
      removeAccount(row.id)
    }
    delete errors[row.id]
  }

  const getValidation = (row: RowState): ValidationResult => {
    const labelsOk = row.labelInput.length <= 50
    const loginOk = row.login.trim().length > 0 && row.login.length <= 100
    const passwordOk =
      row.type === 'LDAP'
        ? true
        : row.password.trim().length > 0 && row.password.length <= 100

    return { labelsOk, loginOk, passwordOk }
  }

  const applyErrors = (
    id: string,
    validity: ValidationResult,
    fields?: ErrorField[],
  ) => {
    const next = { ...ensureErrors(id) }
    if (!fields || fields.includes('labels')) {
      next.labels = !validity.labelsOk
    }
    if (!fields || fields.includes('login')) {
      next.login = !validity.loginOk
    }
    if (!fields || fields.includes('password')) {
      next.password = !validity.passwordOk
    }
    errors[id] = next
  }

  const saveFieldById = (id: string, field: ErrorField) => {
    const row = getRowById(id)
    if (!row) {
      return
    }
    const validity = getValidation(row)
    const isFieldValid =
      field === 'labels'
        ? validity.labelsOk
        : field === 'login'
          ? validity.loginOk
          : validity.passwordOk

    applyErrors(id, validity, [field])
    if (isFieldValid) {
      const allValid = validity.labelsOk && validity.loginOk && validity.passwordOk
      if (allValid) {
        saveRow(row)
      }
    }
  }

  const saveRow = (row: RowState) => {
    const labels = parseLabels(row.labelInput)
    const account: Account = {
      id: row.id,
      labels,
      type: row.type,
      login: row.login,
      password: row.type === 'LDAP' ? null : row.password,
    }

    insertAccount(account)
    row.persisted = true
    row.labelInput = labelsToString(labels)
    if (row.type === 'LDAP') {
      row.password = ''
    }
  }

  const saveRowById = (id: string) => {
    const row = getRowById(id)
    if (!row) {
      return
    }
    const validity = getValidation(row)
    const isValid = validity.labelsOk && validity.loginOk && validity.passwordOk
    if (!isValid) {
      applyErrors(row.id, validity)
      return
    }
    saveRow(row)
  }

  const handleTypeChangeById = (id: string, nextType: AccountType) => {
    updateRow(id, { type: nextType })
    const row = getRowById(id)
    if (!row) {
      return
    }
    if (nextType === 'LDAP') {
      updateRow(id, { password: '' })
      const currentErrors = ensureErrors(id)
      currentErrors.password = false
    }
    const validity = getValidation(row)
    const isValid = validity.labelsOk && validity.loginOk && validity.passwordOk
    if (isValid) {
      saveRow(row)
    }
  }

  return {
    accounts,
    rows,
    errors,
    typeOptions,
    addRow,
    updateRow,
    removeRowById,
    saveRowById,
    saveFieldById,
    handleTypeChangeById,
  }
})
