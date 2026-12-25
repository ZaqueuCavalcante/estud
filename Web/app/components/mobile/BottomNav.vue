<script setup lang="ts">
const { mobileNav, activeMobileNavLink } = useMobileNav()
</script>

<template>
  <nav
    aria-label="Navegação principal"
    class="fixed inset-x-0 bottom-0 z-30 border-t border-default bg-default/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
  >
    <ul
      class="mx-auto grid h-(--bottom-nav-height) max-w-md"
      :style="{ gridTemplateColumns: `repeat(${mobileNav.length}, minmax(0, 1fr))` }"
    >
      <li v-for="link in mobileNav" :key="link.to">
        <NuxtLink
          :to="link.to"
          :aria-current="activeMobileNavLink?.to === link.to ? 'page' : undefined"
          class="group flex h-full flex-col items-center justify-center gap-0.5 text-2xs font-medium transition-colors"
          :class="activeMobileNavLink?.to === link.to ? 'text-primary' : 'text-muted active:text-highlighted'"
        >
          <span
            class="grid h-8 w-14 place-items-center rounded-full transition-colors"
            :class="activeMobileNavLink?.to === link.to ? 'bg-primary/10' : 'group-active:bg-elevated'"
          >
            <UIcon :name="link.icon" class="size-6" />
          </span>
          <span class="max-w-full truncate">{{ link.label }}</span>
        </NuxtLink>
      </li>
    </ul>
  </nav>
</template>
