<script setup lang="ts">
import Button from 'primevue/button'
import Select from 'primevue/select'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import type {
  AccountType,
  ErrorField,
  RowState,
  TypeOption,
} from '@/types/accounts'

const { row, typeOptions, isSaved } = defineProps<{
  row: RowState
  typeOptions: TypeOption[]
  isSaved?: boolean
}>()

const emit = defineEmits<{
  (event: 'update', id: string, patch: Partial<RowState>): void
  (event: 'save', id: string, field: ErrorField): void
  (event: 'type-change', id: string, nextType: AccountType): void
  (event: 'remove', id: string): void
}>()

const onTypeChange = (value: AccountType) => {
  emit('type-change', row.id, value)
}
</script>

<template>
  <div
    :class="[
      'accounts-table__row',
      {
        'accounts-table__row__saved': isSaved,
      },
    ]"
  >
    <div class="accounts-table__cell">
      <span class="accounts-table__cell_label">Метки</span>
      <InputText
        :model-value="row.labelInput"
        placeholder="Например: prod; admin"
        :maxlength="50"
        :class="row.errors.labels ? 'p-invalid' : ''"
        @update:model-value="emit('update', row.id, { labelInput: $event })"
        @blur="emit('save', row.id, 'labels')"
      />
    </div>

    <div class="accounts-table__cell">
      <span class="accounts-table__cell_label">Тип записи</span>
      <Select
        :model-value="row.type"
        :options="typeOptions"
        option-label="label"
        option-value="value"
        placeholder="Выберите тип"
        @update:model-value="onTypeChange"
      />
    </div>

    <div class="accounts-table__cell">
      <span class="accounts-table__cell_label">Логин</span>
      <InputText
        :model-value="row.login"
        placeholder="Введите логин"
        :maxlength="100"
        :class="row.errors.login ? 'p-invalid' : ''"
        @update:model-value="emit('update', row.id, { login: $event })"
        @blur="emit('save', row.id, 'login')"
      />
    </div>

    <div class="accounts-table__cell">
      <span class="accounts-table__cell_label">Пароль</span>
      <Password
        v-if="row.type === 'LOCAL'"
        :model-value="row.password"
        placeholder="Введите пароль"
        :maxlength="100"
        :inputClass="row.errors.password ? 'p-invalid' : ''"
        :feedback="false"
        toggleMask
        @update:model-value="emit('update', row.id, { password: $event })"
        @blur="emit('save', row.id, 'password')"
      />
      <div v-else class="accounts-table__placeholder">Скрыто для LDAP</div>
    </div>

    <div class="accounts-table__cell accounts-table__cell_actions">
      <span class="accounts-table__cell_label">Действия</span>
      <Button
        icon="pi pi-trash"
        text
        severity="danger"
        class="accounts-table__icon-button"
        @click="emit('remove', row.id)"
      />
    </div>
  </div>
</template>

<style scoped lang="scss">
.accounts-table {
  &__row {
    display: grid;
    grid-template-columns:
      minmax(180px, 1.3fr) minmax(140px, 0.7fr) minmax(160px, 1fr)
      minmax(160px, 1fr) 70px;
    gap: 16px;
    align-items: center;
    padding: 16px;
    border-radius: 16px;
    border: 1px solid #e2e8f0;
    background: #ffffff;
    box-shadow: 0 12px 24px rgba(15, 23, 42, 0.06);

    &__saved {
      animation: row-saved 600ms ease;
    }
  }

  &__cell {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;

    :global(.p-password) {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      flex-wrap: nowrap;
      max-width: 100%;
    }

    :global(.p-password .p-password-input) {
      width: 100%;
      max-width: calc(16ch + 2.5rem);
      padding-right: 2.5rem;
      flex: 1 1 auto;
      min-width: 0;
    }

    :global(.p-password-toggle-mask-icon) {
      position: static !important;
      transform: none;
      flex: 0 0 auto;
      font-size: 1.5em;
      cursor: pointer;
    }

    &_label {
      display: none;
      font-size: 0.72rem;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: #94a3b8;
    }

    &_actions {
      align-items: center;
    }
  }

  &__icon-button {
    border-radius: 12px;
  }

  &__placeholder {
    height: 40px;
    display: flex;
    align-items: center;
    padding: 0 12px;
    border-radius: 12px;
    border: 1px dashed #cbd5f5;
    background: #f8fafc;
    color: #94a3b8;
    font-size: 0.85rem;
  }
}

@keyframes row-saved {
  0% {
    border-color: #93c5fd;
    box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.35);
  }
  60% {
    border-color: #60a5fa;
    box-shadow: 0 0 0 6px rgba(59, 130, 246, 0.18);
  }
  100% {
    border-color: #e2e8f0;
    box-shadow: 0 12px 24px rgba(15, 23, 42, 0.06);
  }
}

@media (max-width: 980px) {
  .accounts-table {
    &__row {
      grid-template-columns: 1fr;
    }

    &__cell_label {
      display: block;
    }

    &__cell_actions {
      align-items: flex-start;
    }

    &__cell {
      :global(.p-password) {
        width: 100%;
        display: flex;
      }

      :global(.p-password .p-password-input) {
        width: 100%;
        max-width: none;
        flex: 1 1 auto;
        min-width: 0;
      }
    }
  }
}
</style>
