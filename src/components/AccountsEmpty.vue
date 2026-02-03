<template>
  <div class="accounts-empty">
    <div class="accounts-empty__title">Пока нет учетных записей</div>
    <div class="accounts-empty__text">
      Нажмите кнопку «Добавить», чтобы создать первую запись.
    </div>
  </div>
</template>

<style scoped lang="scss">
.accounts-empty {
  border: 1px dashed #cbd5f5;
  border-radius: 16px;
  padding: 28px;
  text-align: center;
  background: #f8fafc;

  &__title {
    font-weight: 600;
    margin-bottom: 8px;
  }

  &__text {
    color: #64748b;
  }
}
</style>
