<script setup lang="ts">
import Button from 'primevue/button'

const emit = defineEmits<{
  (event: 'add'): void
}>()
</script>

<template>
  <header class="accounts-header">
    <div>
      <span class="accounts-header__eyebrow">Управление доступом</span>
      <h1 class="accounts-header__title">Учетные записи</h1>
    </div>
    <Button
      label="Добавить"
      icon="pi pi-plus"
      iconPos="left"
      class="accounts-header__action"
      severity="primary"
      @click="emit('add')"
    />
  </header>
</template>

<style scoped lang="scss">
.accounts-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;

  &__eyebrow {
    text-transform: uppercase;
    letter-spacing: 0.22em;
    font-size: 0.68rem;
    color: #1d4ed8;
    margin: 0 0 6px;
    font-weight: 600;
  }

  &__title {
    font-size: clamp(1.6rem, 3vw, 2.2rem);
    margin: 0;
  }

  &__action {
    border-radius: 50%;
    padding-inline: 16px;
    font-weight: 600;

    :global(.p-button-icon) {
      margin-right: 8px;
    }
  }
}

@media (max-width: 640px) {
  .accounts-header {
    &__action {
      margin-left: 0;
    }
  }
}
</style>
