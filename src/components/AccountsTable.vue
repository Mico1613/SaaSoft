<script setup lang="ts">
import AccountRow from '@/components/AccountRow.vue'
import type { ErrorField, RowState, TypeOption } from '@/types/accounts'

const props = defineProps<{
  rows: RowState[]
  typeOptions: TypeOption[]
  savedRows: Record<string, number>
}>()

const emit = defineEmits<{
  (event: 'update', id: string, patch: Partial<RowState>): void
  (event: 'save', id: string, field: ErrorField): void
  (event: 'type-change', id: string, nextType: RowState['type']): void
  (event: 'remove', id: string): void
}>()
</script>

<template>
  <div class="accounts-table">
    <div class="accounts-table__header">
      <span class="accounts-table__header-cell">Метки</span>
      <span class="accounts-table__header-cell">Тип записи</span>
      <span class="accounts-table__header-cell">Логин</span>
      <span class="accounts-table__header-cell">Пароль</span>
      <span
        class="accounts-table__header-cell accounts-table__header-cell--actions"
        >Действия</span
      >
    </div>

    <TransitionGroup name="row" tag="div" class="accounts-table__body">
      <AccountRow
        v-for="row in props.rows"
        :key="row.id"
        :row="row"
        :type-options="props.typeOptions"
        :is-saved="Boolean(props.savedRows[row.id])"
        @update="(id, patch) => emit('update', id, patch)"
        @save="(id, field) => emit('save', id, field)"
        @type-change="(id, nextType) => emit('type-change', id, nextType)"
        @remove="(id) => emit('remove', id)"
      />
    </TransitionGroup>
  </div>
</template>

<style scoped lang="scss">
.accounts-table {
  display: flex;
  flex-direction: column;
  gap: 16px;

  &__header {
    display: grid;
    grid-template-columns:
      minmax(180px, 1.3fr) minmax(140px, 0.7fr) minmax(160px, 1fr)
      minmax(160px, 1fr) 70px;
    gap: 16px;
    align-items: center;
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    color: #64748b;
    font-weight: 600;
    padding: 0 4px;
  }

  &__body {
    display: grid;
    grid-auto-flow: row;
    gap: 8px;
  }

  &__header-cell--actions {
    text-align: center;
  }
}

@media (max-width: 980px) {
  .accounts-table {
    &__header {
      display: none;
    }
  }
}
</style>
