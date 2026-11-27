<script setup>
// Fotka autora. Kým nie je nastavená v data/site.js, zobrazí sa decentný blok s monogramom.
import { site } from '../data/site'
import { useI18n } from '../i18n'
import AppPhoto from './AppPhoto.vue'

defineProps({ ratio: { type: String, default: '4/5' } })
const { t } = useI18n()
</script>

<template>
  <AppPhoto v-if="site.aboutPhoto" :name="site.aboutPhoto" :ratio="ratio" alt="Adam Lukac" />
  <div v-else class="placeholder" :style="{ aspectRatio: ratio }" role="img" aria-label="Adam Lukac">
    <span class="placeholder__mono">AL</span>
    <span class="caption">{{ t('common.photoSoon') }}</span>
  </div>
</template>

<style scoped>
.placeholder {
  width: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--space-md);
  background: var(--color-bg-photo-placeholder);
}
.placeholder__mono {
  /* Monogram: strana S, písmo 0,4·S, rám 0,034·S (= 0,085 písma), Jost Regular, rám dovnútra. */
  --mono: 72px;
  --mono-font: calc(var(--mono) * 0.4);
  --mono-tracking: 0.08em;
  box-sizing: border-box;
  display: grid; place-items: center; width: var(--mono); height: var(--mono);
  border: calc(var(--mono) * 0.034) solid var(--color-border-strong); color: var(--color-text-brand);
  font-weight: 400; font-size: var(--mono-font); line-height: 1; letter-spacing: var(--mono-tracking);
  /* Posun o koncový letter-spacing, aby medzera za „L“ nerozhadzovala vodorovný stred. */
  padding-left: var(--mono-tracking);
  /* Optické centrovanie na výšku verzálok (cap height) – stred medzi účiarím a vrcholom verzálok. */
  text-box: trim-both cap alphabetic;
}
/* Bez podpory text-box: Jost má ascent 1,07 em, descent 0,375 em, cap 0,7 em. Pri line-height 1 je účiarie 0,8475 em
   od vrchu riadku, stred verzálok 0,4975 em → posun o 0,0025 em nadol. */
@supports not (text-box: trim-both cap alphabetic) {
  .placeholder__mono { padding-top: 0.005em; }
}
</style>
