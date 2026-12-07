<script setup lang="ts">
import { NphOverlayHost } from '@iatec/nephos-vue';
</script>

<template>
  <RouterView />
  <!-- The content of the dialogs opened with useNphDialog() renders here, so it keeps what the application provides. -->
  <NphOverlayHost />
</template>
