<script setup lang="ts">
import AccountsHeader from '@/components/AccountsHeader.vue'
import AccountsHint from '@/components/AccountsHint.vue'
import AccountsEmpty from '@/components/AccountsEmpty.vue'
import AccountsTable from '@/components/AccountsTable.vue'
import { storeToRefs } from 'pinia'
import { useAccountStore } from '@/store/useAccountStore'
import type { TypeOption } from '@/types/accounts.ts'

const typeOptions: TypeOption[] = [
  { label: 'Локальная', value: 'LOCAL' },
  { label: 'LDAP', value: 'LDAP' },
]

const store = useAccountStore()
const { rows, savedRows } = storeToRefs(store)
const {
  addRow,
  updateRow,
  removeRowById,
  saveFieldById,
  handleTypeChangeById,
} = store
</script>

<template>
  <main class="accounts-page">
    <section class="accounts-page__card">
      <AccountsHeader @add="addRow" />
      <AccountsHint />

      <Transition name="fade-scale" mode="out-in">
        <AccountsEmpty v-if="rows.length === 0" key="empty" />

        <AccountsTable
          v-else
          key="table"
          :rows="rows"
          :type-options="typeOptions"
          :saved-rows="savedRows"
          @update="updateRow"
          @save="saveFieldById"
          @type-change="handleTypeChangeById"
          @remove="removeRowById"
        />
      </Transition>
    </section>
  </main>
</template>

<style scoped lang="scss">
.accounts-page {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  padding: 48px 24px 64px;
  box-sizing: border-box;

  &__card {
    width: min(1120px, 100%);
    background: #ffffff;
    border-radius: 24px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 30px 60px rgba(15, 23, 42, 0.08);
    padding: 32px;
    display: flex;
    flex-direction: column;
    gap: 24px;
  }
}

.fade-scale-enter-active,
.fade-scale-leave-active {
  transition:
    opacity 200ms ease,
    transform 200ms ease;
}

.fade-scale-enter-from,
.fade-scale-leave-to {
  opacity: 0;
  transform: scale(0.98);
}

@media (max-width: 640px) {
  .accounts-page {
    padding: 32px 16px 48px;

    &__card {
      padding: 24px 16px;
    }
  }
}
</style>
