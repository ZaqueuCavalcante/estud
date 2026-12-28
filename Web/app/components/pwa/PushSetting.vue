<script setup lang="ts">
const toast = useToast()
const { status, loading, enable, disable } = usePushNotifications()

async function onChange(value: boolean) {
  try {
    await (value ? enable() : disable())
  } catch {
    toast.add({
      title: 'Erro',
      description: value ? 'Não foi possível ativar as notificações.' : 'Não foi possível desativar as notificações.',
      color: 'error'
    })
  }
}
</script>

<template>
  <div class="flex w-full items-center gap-4 px-4 py-3">
    <span class="grid size-10 shrink-0 place-items-center rounded-full bg-elevated text-toned">
      <UIcon :name="status === 'on' ? 'i-lucide-bell-ring' : 'i-lucide-bell-off'" class="size-5" />
    </span>
    <span class="min-w-0 flex-1">
      <span class="block font-medium text-highlighted">Notificações neste aparelho</span>
      <span v-if="status === 'blocked'" class="block text-sm text-muted">
        Bloqueadas. Para receber, libere as notificações do Estud nos ajustes do aparelho.
      </span>
    </span>
    <USwitch
      aria-label="Notificações neste aparelho"
      :model-value="status === 'on'"
      :loading="loading"
      :disabled="loading || status === 'blocked'"
      @update:model-value="(value: boolean) => { onChange(value) }"
    />
  </div>
</template>
