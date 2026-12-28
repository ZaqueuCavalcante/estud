<script setup lang="ts">
const { status, loading, enable } = usePushNotifications()
const { ready, dismiss } = usePwaBanner('estud-push-banner')

const visible = computed(() => ready.value && status.value === 'off')

async function onEnable() {
  await enable().catch(() => {})
  if (status.value === 'off') dismiss()
}
</script>

<template>
  <Transition name="pwa-banner">
    <aside
      v-if="visible"
      aria-label="Ativar notificações"
      class="fixed inset-x-3 bottom-[calc(var(--bottom-nav-space,0px)+1rem)] z-40 mx-auto flex max-w-md items-center gap-3 rounded-xl bg-default p-3 shadow-lg ring ring-default"
    >
      <UIcon name="i-lucide-bell-ring" class="size-8 shrink-0 text-primary" />
      <div class="min-w-0 flex-1">
        <p class="font-semibold text-highlighted">
          Ative as notificações
        </p>
        <p class="text-sm text-muted">
          Saiba na hora de avisos e atividades.
        </p>
      </div>
      <UButton label="Ativar" :loading="loading" @click="() => { onEnable() }" />
      <UButton
        icon="i-lucide-x"
        color="neutral"
        variant="ghost"
        aria-label="Agora não"
        @click="() => { dismiss() }"
      />
    </aside>
  </Transition>
</template>
