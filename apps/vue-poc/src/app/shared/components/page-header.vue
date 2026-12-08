<script setup lang="ts">
/** The title of a page and, optionally, a line that says what it is for. */
defineProps<{ readonly heading: string; readonly description?: string }>();
</script>

<template>
  <header class="header">
    <h1 class="title">{{ heading }}</h1>
    <p v-if="description" class="description">{{ description }}</p>
  </header>
</template>

<style scoped>
.header {
  margin-block-end: var(--nph-space-section);
}
.title {
  margin: 0;
  font-size: var(--nph-text-heading-lg-font-size);
  line-height: var(--nph-text-heading-lg-line-height);
  font-weight: var(--nph-text-heading-lg-font-weight);
}
.description {
  margin: var(--nph-space-stack-tight) 0 0;
  color: var(--nph-color-muted-foreground);
  font-size: var(--nph-text-body-md-font-size);
  line-height: var(--nph-text-body-md-line-height);
}
</style>
