<script setup lang="ts">
import { NphCard } from '@iatec/nephos-vue/nph-card';

/** One card of the settings, with its fields stacked. */
defineProps<{ readonly heading: string; readonly description: string }>();
</script>

<template>
  <NphCard :heading="heading" :heading-level="2" :description="description">
    <div class="fields">
      <slot />
    </div>
  </NphCard>
</template>

<style scoped>
.fields {
  display: flex;
  flex-direction: column;
  gap: var(--nph-space-stack);
}
</style>
