<script setup lang="ts">
const { account } = useUserAccount()
const { moreGroups } = useMobileNav()
const { canInstall, install } = usePwaInstall()
const { status: pushStatus } = usePushNotifications()

const rowClass = 'flex w-full items-center gap-4 px-4 py-3 text-left transition-colors hover:bg-elevated/50 active:bg-elevated'
const listClass = 'mt-2 divide-y divide-default overflow-hidden rounded-xl bg-default ring ring-default'
</script>

<template>
  <UDashboardPanel id="more">
    <template #header>
      <UDashboardNavbar title="Mais">
        <template #leading>
          <PageIcon icon="i-lucide-menu" />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <ClientOnly>
        <div class="mx-auto flex w-full max-w-xl flex-col gap-6">
          <NuxtLink
            to="/account"
            class="flex items-center gap-4 rounded-xl bg-default p-4 ring ring-default transition-colors hover:bg-elevated/50 active:bg-elevated"
          >
            <UAvatar :src="account?.profilePhoto ?? undefined" :alt="account?.name" size="xl" />
            <span class="min-w-0 flex-1">
              <span class="block truncate text-lg font-medium text-highlighted">{{ account?.name }}</span>
              <span class="block truncate text-sm text-muted">{{ account?.role }} · {{ account?.institution }}</span>
            </span>
            <UIcon name="i-lucide-chevron-right" class="size-5 shrink-0 text-dimmed" />
          </NuxtLink>

          <section v-for="group in moreGroups" :key="group.id">
            <h2 class="px-1 text-xs font-semibold tracking-wider text-muted uppercase">
              {{ group.label ?? 'Geral' }}
            </h2>
            <ul :class="listClass">
              <li v-for="item in group.items" :key="item.to">
                <NuxtLink :to="item.to" :class="rowClass">
                  <span class="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                    <UIcon :name="item.icon" class="size-5" />
                  </span>
                  <span class="min-w-0 flex-1 truncate font-medium text-highlighted">{{ item.label }}</span>
                  <UIcon name="i-lucide-chevron-right" class="size-5 shrink-0 text-dimmed" />
                </NuxtLink>
              </li>
            </ul>
          </section>

          <section>
            <h2 class="px-1 text-xs font-semibold tracking-wider text-muted uppercase">
              Estud
            </h2>
            <ul :class="listClass">
              <li v-if="canInstall">
                <button type="button" :class="rowClass" @click="() => { install() }">
                  <span class="grid size-10 shrink-0 place-items-center rounded-full bg-elevated text-toned">
                    <UIcon name="i-lucide-download" class="size-5" />
                  </span>
                  <span class="min-w-0 flex-1 truncate font-medium text-highlighted">Instalar app</span>
                </button>
              </li>
              <li v-if="pushStatus !== 'unavailable'">
                <PwaPushSetting />
              </li>
              <li>
                <NuxtLink to="/docs" :class="rowClass">
                  <span class="grid size-10 shrink-0 place-items-center rounded-full bg-elevated text-toned">
                    <UIcon name="i-lucide-book-open" class="size-5" />
                  </span>
                  <span class="min-w-0 flex-1 truncate font-medium text-highlighted">Documentação</span>
                  <UIcon name="i-lucide-chevron-right" class="size-5 shrink-0 text-dimmed" />
                </NuxtLink>
              </li>
            </ul>
          </section>
        </div>
      </ClientOnly>
    </template>
  </UDashboardPanel>
</template>
