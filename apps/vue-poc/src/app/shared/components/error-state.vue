<script setup lang="ts">
import { NphButton } from '@iatec/nephos-vue/nph-button';
import { NphEmpty } from '@iatec/nephos-vue/nph-empty';

/** What an area shows when its data could not load, with the way to try again. */
defineProps<{ readonly heading: string; readonly description?: string; readonly retryText: string }>();
const emit = defineEmits<{ retry: [] }>();
</script>

<template>
  <NphEmpty :heading="heading" :description="description ?? ''" />
  <div class="retry">
    <NphButton severity="primary" emphasis="outline" @click="emit('retry')">{{ retryText }}</NphButton>
  </div>
</template>

<style scoped>
.retry {
  display: flex;
  justify-content: center;
  margin-block-start: var(--nph-space-stack);
}
</style>
