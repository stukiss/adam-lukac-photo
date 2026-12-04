<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from '../i18n'
import { useLocalePath, photoUrl } from '../composables/useLocalePath'
import { setHeaderOverlay } from '../composables/useHeaderOverlay'
import { categories, categoryCovers, landingGrid } from '../data/galleries'
import AboutPhoto from '../components/AboutPhoto.vue'
import BaseButton from '../components/BaseButton.vue'
import CategoryCard from '../components/CategoryCard.vue'
import CtaBlock from '../components/CtaBlock.vue'

const { t, c } = useI18n()
const lp = useLocalePath()

const colsFor = (w) => (w >= 1600 ? 8 : w >= 900 ? 6 : w >= 600 ? 4 : 3)
const sizes = '(min-width: 1600px) 12.5vw, (min-width: 900px) 16.67vw, (min-width: 600px) 25vw, 33.34vw'

const landing = ref(null)
const quote = ref(null)
const size = ref({
  w: typeof window === 'undefined' ? 1440 : window.innerWidth,
  h: typeof window === 'undefined' ? 900 : window.innerHeight,
})

const cols = computed(() => colsFor(size.value.w))
const tiles = computed(() => {
  const rows = Math.ceil(size.value.h / (size.value.w / cols.value))
  return Array.from({ length: cols.value * rows }, (_, i) => ({
    name: landingGrid[i % landingGrid.length],
    row: Math.floor(i / cols.value),
  }))
})

const quoteParts = computed(() => t('home.quote').split('\n'))

function scrollToQuote(e) {
  e.preventDefault()
  const el = quote.value
  if (!el) return
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
  el.focus({ preventScroll: true })
}

let ro = null
function updateOverlay() {
  const header = document.querySelector('.header')
  const bottom = landing.value?.getBoundingClientRect().bottom ?? 0
  setHeaderOverlay(bottom > (header?.offsetHeight ?? 0))
}

onMounted(() => {
  ro = new ResizeObserver(() => {
    if (!landing.value) return
    size.value = { w: landing.value.offsetWidth, h: landing.value.offsetHeight }
    updateOverlay()
  })
  ro.observe(landing.value)
  window.addEventListener('scroll', updateOverlay, { passive: true })
  window.addEventListener('resize', updateOverlay)
  nextTick(updateOverlay)
})

onBeforeUnmount(() => {
  ro?.disconnect()
  window.removeEventListener('scroll', updateOverlay)
  window.removeEventListener('resize', updateOverlay)
  setHeaderOverlay(false)
})
</script>

<template>
  <!-- Úvod: fotomriežka s mottom -->
  <section ref="landing" class="landing">
    <div class="landing__grid" aria-hidden="true">
      <div v-for="(tile, i) in tiles" :key="i" class="landing__tile">
        <img
          :src="photoUrl(tile.name, 800)"
          :srcset="`${photoUrl(tile.name, 800)} 800w`"
          :sizes="sizes"
          alt=""
          :loading="tile.row < 2 ? 'eager' : 'lazy'"
          :fetchpriority="tile.row === 0 ? 'high' : undefined"
          decoding="async"
        />
      </div>
    </div>
    <div class="landing__shade" />
    <div class="landing__content">
      <p class="eyebrow landing__eyebrow">{{ t('home.eyebrow') }}</p>
      <h1 class="landing__title">{{ t('home.title') }}</h1>
      <div class="landing__actions">
        <BaseButton variant="primary-light" :to="lp('contact')">{{ t('common.writeMe') }}</BaseButton>
        <BaseButton variant="secondary-light" href="#citat" @click="scrollToQuote">{{ t('common.learnMore') }}</BaseButton>
      </div>
    </div>
  </section>

  <!-- Citát -->
  <section id="citat" ref="quote" tabindex="-1" class="container section quote">
    <div class="accent-line" />
    <p class="h2 quote__text">
      <template v-for="(part, i) in quoteParts" :key="i">
        <span class="quote__part">{{ part }}</span><template v-if="i < quoteParts.length - 1"> </template>
      </template>
    </p>
  </section>

  <!-- Čo fotím -->
  <section class="container section">
    <div class="section-head">
      <h2>{{ t('home.categoriesTitle') }}</h2>
      <BaseButton variant="link" :to="lp('portfolio')">{{ t('common.wholePortfolio') }}</BaseButton>
    </div>
    <div class="grid-3">
      <CategoryCard
        v-for="cat in categories"
        :key="cat"
        :photo="categoryCovers[cat]"
        :title="c.categories[cat].name"
        :text="c.categories[cat].text"
        :to="{ ...lp('portfolio'), query: { kategoria: cat } }"
      />
    </div>
  </section>

  <!-- Ako to prebieha -->
  <section class="container section">
    <h2 class="block-title">{{ t('home.stepsTitle') }}</h2>
    <ol class="steps">
      <li v-for="(s, i) in c.home.steps" :key="s.title" class="rule-top">
        <p class="eyebrow">{{ String(i + 1).padStart(2, '0') }}</p>
        <h3>{{ s.title }}</h3>
        <p class="muted">{{ s.text }}</p>
      </li>
    </ol>
  </section>

  <!-- O mne -->
  <section class="container section about">
    <div class="about__media"><AboutPhoto ratio="480/560" /></div>
    <div class="about__text">
      <p class="eyebrow">{{ t('home.aboutEyebrow') }}</p>
      <h2>{{ t('home.aboutTitle') }}</h2>
      <p class="lead">{{ t('home.aboutText') }}</p>
      <BaseButton variant="link" :to="lp('about')">{{ t('common.moreAboutMe') }}</BaseButton>
    </div>
  </section>

  <!-- Referencie (zobrazia sa, keď ich doplníš do sk.js) -->
  <section v-if="c.home.testimonials.length" class="container section quotes">
    <p class="eyebrow">{{ t('home.testimonialsEyebrow') }}</p>
    <figure v-for="q in c.home.testimonials" :key="q.text">
      <blockquote class="h2">„{{ q.text }}“</blockquote>
      <figcaption class="caption">— {{ q.author }}</figcaption>
    </figure>
  </section>

  <CtaBlock />
</template>

<style scoped>
.landing {
  position: relative; overflow: hidden;
  min-height: 100vh; min-height: 100svh;
  background: var(--color-bg-brand);
  display: flex; flex-direction: column; justify-content: center;
}
.landing__grid { --cols: 3; position: absolute; inset: 0; display: grid; grid-template-columns: repeat(var(--cols), 1fr); align-content: start; }
.landing__tile { aspect-ratio: 1; overflow: hidden; }
.landing__tile img { width: 100%; height: 100%; object-fit: cover; display: block; }
.landing__shade {
  position: absolute; inset: 0;
  background: radial-gradient(ellipse at center, transparent 45%, var(--color-overlay-vignette) 100%), var(--color-overlay-photo);
}
.landing__content {
  position: relative; display: flex; flex-direction: column; align-items: center; text-align: center;
  padding: calc(var(--header-h) + var(--space-lg)) var(--gutter);
}
.landing__eyebrow { color: var(--color-on-photo); opacity: .85; margin-bottom: var(--space-lg); }
.landing__title {
  color: var(--color-on-photo); font-weight: 400; line-height: 1;
  font-size: var(--text-hero); max-width: 1100px; white-space: pre-line;
}
.landing__actions { display: flex; flex-direction: column; align-items: center; gap: var(--space-md); margin-top: var(--space-xl); }
.landing__actions :deep(.btn) { width: 280px; }

.quote { display: flex; flex-direction: column; align-items: center; gap: var(--space-lg); text-align: center; scroll-margin-top: calc(var(--header-h) + var(--section-gap)); outline: none; }
.quote__text { color: var(--color-text-brand); max-width: 900px; }
.quote__part { display: inline; }
.section-head { display: flex; justify-content: space-between; align-items: center; gap: var(--space-md); margin-bottom: var(--space-xl); }
.block-title { margin-bottom: var(--space-xl); }
.grid-3 { display: grid; gap: var(--space-xl); }
.steps { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-lg); }
.steps li { display: flex; flex-direction: column; gap: 12px; }
.about { display: flex; flex-direction: column; gap: var(--space-lg); }
.about__text { display: flex; flex-direction: column; gap: 20px; align-items: flex-start; }
.quotes { text-align: center; display: grid; gap: var(--space-xl); justify-items: center; }
.quotes figure { margin: 0; max-width: 880px; display: grid; gap: var(--space-md); }
.quotes blockquote { margin: 0; color: var(--color-text-brand); }

@media (min-width: 600px) {
  .landing__grid { --cols: 4; }
  .landing__actions { flex-direction: row; }
  .landing__actions :deep(.btn) { width: auto; }
}
@media (min-width: 900px) {
  .landing__grid { --cols: 6; }
  .quote__part { display: block; }
  .grid-3 { grid-template-columns: repeat(3, 1fr); }
  .steps { grid-template-columns: repeat(4, 1fr); gap: var(--space-xl); }
  .about { flex-direction: row; align-items: center; gap: var(--space-2xl); }
  .about__media { flex: 0 0 38%; }
}
@media (min-width: 1600px) {
  .landing__grid { --cols: 8; }
}
</style>
