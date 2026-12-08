<script setup lang="ts">
import { NphEmpty } from '@iatec/nephos-vue/nph-empty';

/** What an area shows when it has nothing to show: `nph-empty` with the texts of the page. */
defineProps<{ readonly heading: string; readonly description?: string }>();
</script>

<template>
  <NphEmpty :heading="heading" :description="description ?? ''" />
</template>
