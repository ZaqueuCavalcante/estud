<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'
import type { SidebarGroup, SidebarLink } from '~/composables/useSidebarNav'

const open = ref(false)
const { account, fetchAccount } = useUserAccount()
const { unreadCount } = useNotifications()
const { isNotificationsSlideoverOpen } = useDashboard()
const { classes: currentClasses, canSeeClasses, fetchClasses: fetchCurrentClasses } = useCurrentClasses()

const { sidebarGroups, visibleGroups: allowedGroups, isLinkActive, isSidebarLinkActive } = useSidebarNav()

const route = useRoute()

const visibleGroups = computed<SidebarGroup[]>(() =>
  allowedGroups.value
    .map(group => ({ ...group, items: group.items.filter(({ mobileOnly }) => !mobileOnly) }))
    .filter(group => group.items.length > 0)
)

onMounted(() => { if (!account.value) fetchAccount() })

watch(account, () => { fetchCurrentClasses() }, { immediate: true })

const showCurrentClasses = computed(() => canSeeClasses.value && currentClasses.value.length > 0)

const currentClassesLinks = computed<NavigationMenuItem[]>(() =>
  currentClasses.value.map(({ id, name }) => {
    const to = `/classes/${id}`
    return {
      label: name,
      to,
      slot: 'turma' as const,
      // Nome de disciplina raramente cabe em uma linha na largura da sidebar.
      ui: { linkLabel: 'whitespace-normal line-clamp-4 leading-tight' },
      // Prefixo, não igualdade: as telas de dentro da turma
      // (/classes/186/activities/26) também mantêm a turma destacada.
      active: isLinkActive(to),
      onSelect: () => { open.value = false },
    }
  })
)

function toLink(link: SidebarLink): NavigationMenuItem {
  const { label, icon, to } = link
  return {
    label,
    icon,
    to,
    active: isSidebarLinkActive(link),
    onSelect: () => { open.value = false },
  }
}

// Quais grupos estão expandidos. O accordion do UNavigationMenu é
// não-controlado por padrão, e o `defaultOpen` dos itens só é lido na
// montagem — como os grupos só aparecem depois que a conta carrega, nesse
// momento a lista ainda está vazia e tudo nasceria fechado. Controlando via
// v-model o estado fica correto e ainda sobrevive ao reload.
const collapsibleGroupIds = [
  ...sidebarGroups.filter(group => group.label).map(group => group.id),
  CURRENT_CLASSES_GROUP_ID,
]
const openGroups = useLocalStorage<string[]>('estud-sidebar-open-groups', collapsibleGroupIds)

// Uma lista só: os itens soltos no topo seguidos dos grupos colapsáveis. Se
// fossem listas separadas o UNavigationMenu desenharia um separador entre
// elas. Grupo sem título (o primeiro) não vira accordion.
const links = computed<NavigationMenuItem[]>(() => {
  const ungrouped = visibleGroups.value.filter(group => !group.label)
  const grouped = visibleGroups.value.filter(group => group.label)

  return [
    ...ungrouped.flatMap(group => group.items.map(toLink)),
    ...grouped.map(group => ({
      value: group.id,
      label: group.label,
      icon: group.icon,
      children: group.items.map(toLink),
    })),
    ...(showCurrentClasses.value
      ? [{
          value: CURRENT_CLASSES_GROUP_ID,
          label: 'Turmas',
          icon: 'i-lucide-presentation',
          children: currentClassesLinks.value,
        }]
      : []),
  ]
})

// Navegar pra dentro de um grupo fechado (pelo Ctrl+K ou por um link interno)
// abre o grupo, senão o item ativo ficaria escondido. Só adiciona — colapsar
// um grupo estando numa página dele continua valendo.
watch([() => route.path, visibleGroups], () => {
  const activeGroup = visibleGroups.value.find(
    group => group.label && group.items.some(isSidebarLinkActive)
  )
  if (activeGroup && !openGroups.value.includes(activeGroup.id)) {
    openGroups.value = [...openGroups.value, activeGroup.id]
  }
}, { immediate: true })

const groups = computed(() => [
  ...visibleGroups.value.map(group => ({
    id: group.id,
    label: group.label,
    items: group.items.map(({ label, icon, to }) => ({
      label,
      icon,
      to,
      onSelect: () => { open.value = false },
    })),
  })),
  ...(showCurrentClasses.value
    ? [{
        id: CURRENT_CLASSES_GROUP_ID,
        label: 'Turmas',
        items: currentClassesLinks.value.map(({ label, to, onSelect }) => ({
          label,
          to,
          onSelect,
          icon: 'i-lucide-presentation',
        })),
      }]
    : []),
])
</script>

<template>
  <UDashboardGroup
    unit="rem"
    class="max-lg:[--bottom-nav-space:calc(var(--bottom-nav-height)+env(safe-area-inset-bottom))]"
  >
    <UDashboardSidebar
      id="estud"
      v-model:open="open"
      toggle-side="right"
      collapsible
      :default-size="13"
      class="bg-elevated/25"
      :ui="{ body: 'gap-1', footer: 'lg:border-t lg:border-default' }"
    >
      <template #header="{ collapsed }">
        <TeamsMenu :collapsed="collapsed" />

        <UTooltip v-if="!collapsed" text="Recolher menu">
          <UDashboardSidebarCollapse class="ms-auto" />
        </UTooltip>
      </template>

      <template #default="{ collapsed }">
        <UTooltip v-if="collapsed" text="Expandir menu" :content="{ side: 'right' }">
          <UDashboardSidebarCollapse class="w-full justify-center" />
        </UTooltip>

        <ClientOnly>
          <UNavigationMenu
            v-model="openGroups"
            :collapsed="collapsed"
            :items="links"
            orientation="vertical"
            tooltip
            popover
          >
            <template #turma-label="{ item }">
              <UTooltip :text="item.label" :delay-duration="500" :content="{ side: 'right' }">
                <span>{{ item.label }}</span>
              </UTooltip>
            </template>
          </UNavigationMenu>
        </ClientOnly>

        <UNavigationMenu
          :collapsed="collapsed"
          :items="[
            { label: 'Code', icon: 'i-simple-icons-github', to: 'https://github.com/ZaqueuCavalcante/estud', target: '_blank' },
            { label: 'Documentação', icon: 'i-lucide-book-open', to: '/docs', target: '_blank' }
          ]"
          orientation="vertical"
          :external-icon="false"
          tooltip
          class="mt-auto"
        />
      </template>

      <template #footer="{ collapsed }">
        <ClientOnly>
          <UserMenu :collapsed="collapsed" />

          <template #fallback>
            <USkeleton class="size-8 rounded-full" />
          </template>
        </ClientOnly>
      </template>
    </UDashboardSidebar>

    <UDashboardSearch :groups="groups" />

    <NotificationsSlideover />

    <PwaInstallBanner />
    <PwaIosGuide />
    <PwaPushBanner />

    <div class="fixed top-4 right-6 z-50 flex items-center gap-3">
      <ColorModeToggle />
      <UChip
        :text="unreadCount > 9 ? '+9' : unreadCount"
        :show="unreadCount > 0"
        color="error"
        size="3xl"
        :ui="{ base: 'font-semibold text-xs leading-none h-3.5 min-w-3.5 px-1 rounded-full -translate-x-0.5 translate-y-0.5 pointer-events-none' }"
      >
        <UTooltip text="Notificações">
          <UButton
            icon="i-lucide-bell"
            color="neutral"
            variant="ghost"
            :square="true"
            @click="(e: MouseEvent) => { (e.currentTarget as HTMLElement).blur(); isNotificationsSlideoverOpen = true }"
          />
        </UTooltip>
      </UChip>
    </div>

    <slot />

    <ClientOnly>
      <MobileBottomNav />
    </ClientOnly>
  </UDashboardGroup>
</template>
