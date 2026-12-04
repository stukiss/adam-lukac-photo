<script setup>
// Hlavička: textové logo „Adam Lukac Photo“ vľavo, menu s aktívnou položkou ako krémová „pilulka“ vpravo.
// Na mobile: logo vľavo, burger vpravo a celoobrazovkové menu.
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from '../i18n'
import { useLocalePath } from '../composables/useLocalePath'
import { headerOverlay } from '../composables/useHeaderOverlay'

const { t } = useI18n()
const lp = useLocalePath()
const route = useRoute()
const open = ref(false)

const isHome = computed(() => route.meta.page === 'home')
const overlay = computed(() => headerOverlay.value && !open.value)

const items = ['portfolio', 'about', 'offer', 'contact']
const isActive = (page) =>
  route.meta.page === page || (page === 'portfolio' && route.meta.page === 'gallery')

watch(() => route.fullPath, () => (open.value = false))
watch(open, (v) => document.documentElement.classList.toggle('menu-open', v))
</script>

<template>
  <header class="header" :class="{ 'header--fixed': isHome, 'header--overlay': overlay, 'header--open': open }">
    <div class="container header__inner">
      <RouterLink :to="lp('home')" class="brand" :aria-label="t('meta.siteName')">
        <span class="brand__word">Adam Lukac Photo</span>
      </RouterLink>

      <nav class="nav" aria-label="Hlavné menu">
        <RouterLink
          v-for="p in items"
          :key="p"
          :to="lp(p)"
          class="nav__link"
          :class="{ 'is-active': isActive(p) }"
          :aria-current="isActive(p) ? 'page' : undefined"
        >{{ t(`nav.${p}`) }}</RouterLink>
      </nav>

      <button
        class="burger"
        type="button"
        :aria-expanded="open"
        aria-controls="mobile-menu"
        :aria-label="open ? t('nav.closeMenu') : t('nav.openMenu')"
        @click="open = !open"
      >
        <span /><span /><span />
      </button>
    </div>

    <div v-show="open" id="mobile-menu" class="mobile-menu">
      <nav class="container mobile-menu__nav" aria-label="Mobilné menu">
        <RouterLink v-for="p in items" :key="p" :to="lp(p)" class="mobile-menu__link" :class="{ 'is-active': isActive(p) }">
          {{ t(`nav.${p}`) }}
        </RouterLink>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.header {
  position: sticky; top: 0; z-index: 50;
  background: color-mix(in srgb, var(--color-bg-page) 94%, transparent);
  backdrop-filter: blur(8px);
  transition: background-color .3s, color .3s, backdrop-filter .3s;
}
/* Na domovskej stránke ostáva fixed stále (úvod začína úplne hore), mení sa len vzhľad. */
.header--fixed { position: fixed; left: 0; right: 0; }
.header--overlay { background: transparent; backdrop-filter: none; }
/* Pri otvorenom mobilnom menu plné pozadie – na úvode by inak presvitala fotomriežka. */
.header--open { background: var(--color-bg-page); }
.header__inner { display: flex; align-items: center; justify-content: space-between; gap: var(--space-lg); height: var(--header-h); }

.brand { display: inline-flex; align-items: center; gap: var(--space-md); text-decoration: none; color: var(--color-text-brand); transition: color .3s; }
.brand__word { text-transform: uppercase; letter-spacing: 0.2em; font-size: 13px; }

.nav { display: none; }

.nav__link {
  font-weight: 500; font-size: var(--text-label); letter-spacing: 0.14em; text-transform: uppercase;
  text-decoration: none; color: var(--color-text-primary);
  padding: var(--space-sm) var(--space-md); border-radius: var(--radius-full);
  transition: background-color .3s, color .3s;
}
.nav__link:hover { color: var(--color-text-brand); background: var(--color-bg-subtle); }
.nav__link.is-active { color: var(--color-text-brand); background: var(--color-bg-subtle); }
.header--overlay .brand, .header--overlay .nav__link { color: var(--color-on-photo); }
.header--overlay .nav__link:hover, .header--overlay .nav__link.is-active { color: var(--color-on-photo); background: var(--color-on-photo-hover); }
.header--overlay .burger span { background: var(--color-on-photo); }
.header--overlay :focus-visible { outline-color: var(--color-on-photo); }

.burger { display: grid; gap: 5px; width: 40px; height: 40px; place-content: center; background: none; border: 0; cursor: pointer; margin-right: -8px; }
.burger span { display: block; width: 20px; height: 1.5px; background: var(--color-text-brand); transition: transform .2s, opacity .2s, background-color .3s; }
.burger[aria-expanded='true'] span:nth-child(1) { transform: translateY(6.5px) rotate(45deg); }
.burger[aria-expanded='true'] span:nth-child(2) { opacity: 0; }
.burger[aria-expanded='true'] span:nth-child(3) { transform: translateY(-6.5px) rotate(-45deg); }

/* backdrop-filter na .header z neho robí containing block aj pre fixed potomkov, preto absolute. */
.mobile-menu {
  position: absolute; top: 100%; left: 0; right: 0;
  height: calc(100vh - var(--header-h));
  height: calc(100dvh - var(--header-h));
  background: var(--color-bg-page); overflow-y: auto;
}
.mobile-menu__nav { display: flex; flex-direction: column; padding-block: var(--space-xl); }
.mobile-menu__link {
  font-size: var(--text-h2); text-decoration: none; color: var(--color-text-brand);
  padding-block: var(--space-md); border-bottom: 1px solid var(--color-border-default);
}
.mobile-menu__link.is-active { color: var(--color-text-accent); }

@media (min-width: 900px) {
  .brand__word { font-size: 16px; }
  .nav { display: flex; gap: var(--space-xs); }
  .burger, .mobile-menu { display: none !important; }
}
</style>

<style>
html.menu-open { overflow: hidden; }
</style>
