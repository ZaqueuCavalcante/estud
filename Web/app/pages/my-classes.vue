<script setup lang="ts">
const { classes, loading } = useCurrentClasses()
</script>

<template>
  <UDashboardPanel id="my-classes">
    <template #header>
      <UDashboardNavbar title="Turmas">
        <template #leading>
          <PageIcon />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <ClientOnly>
        <div v-if="loading" class="flex flex-1 items-center justify-center">
          <AppSpinner class="size-8" />
        </div>

        <TableEmptyState
          v-else-if="classes.length === 0"
          :loading="false"
          icon="i-lucide-presentation"
          message="Você não tem turmas em andamento"
        />

        <ul v-else class="mx-auto w-full max-w-xl divide-y divide-default overflow-hidden rounded-xl bg-default ring ring-default">
          <li v-for="item in classes" :key="item.id">
            <NuxtLink :to="`/classes/${item.id}`" class="flex items-center gap-4 px-4 py-3 transition-colors hover:bg-elevated/50 active:bg-elevated">
              <span class="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                <UIcon name="i-lucide-presentation" class="size-5" />
              </span>
              <span class="min-w-0 flex-1 font-medium text-highlighted">{{ item.name }}</span>
              <UIcon name="i-lucide-chevron-right" class="size-5 shrink-0 text-dimmed" />
            </NuxtLink>
          </li>
        </ul>
      </ClientOnly>
    </template>
  </UDashboardPanel>
</template>
