<script setup lang="ts">
import { NuxtLink } from '#components'
import type { AgendaDiscipline, AgendaDay } from '~/types/agenda'

const props = defineProps<{
  days: AgendaDay[]
}>()

const isMobile = useIsMobile()

const colorByName = computed(() => agendaColors(props.days))

function colorFor(name: string): string {
  return colorByName.value.get(name) ?? agendaPalette[0]!
}

// ── Relógio reativo (atualiza o indicador de "agora" a cada minuto) ──
const now = ref(new Date())
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  timer = setInterval(() => { now.value = new Date() }, 60_000)
})
onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
})

const nowMinutes = computed(() => now.value.getHours() * 60 + now.value.getMinutes())

// ── Dia atual (indicador tipo Google Calendar) ────────────────
const todayKey = computed(() => agendaDayKey(now.value))

// ── Layout do grid ────────────────────────────────────────────
const HOUR_HEIGHT = 64 // px por hora

const visibleDays = computed(() => visibleAgendaDays(props.days))

const gridColumns = computed(() => `56px repeat(${visibleDays.value.length}, 1fr)`)
const dayColumns = computed(() => `repeat(${visibleDays.value.length}, 1fr)`)

const hasAny = computed(() =>
  props.days.some(d => d.disciplines.length > 0),
)

// Faixa de horas exibida (do início mais cedo ao fim mais tarde)
const range = computed(() => {
  let min = Infinity
  let max = -Infinity
  for (const d of props.days) {
    for (const item of d.disciplines) {
      min = Math.min(min, agendaHourToMinutes(item.start))
      max = Math.max(max, agendaHourToMinutes(item.end))
    }
  }
  if (!isFinite(min) || !isFinite(max)) {
    min = 7 * 60
    max = 12 * 60
  }
  const startHour = Math.floor(min / 60)
  const endHour = Math.ceil(max / 60)
  return { startHour, endHour }
})

const hourLabels = computed(() => {
  const labels: string[] = []
  for (let h = range.value.startHour; h <= range.value.endHour; h++) {
    labels.push(`${h.toString().padStart(2, '0')}:00`)
  }
  return labels
})

const gridHeight = computed(() =>
  (range.value.endHour - range.value.startHour) * HOUR_HEIGHT,
)

const BLOCK_GAP = 3 // px de folga vertical pra o card não colar na linha da hora

function blockStyle(item: AgendaDiscipline) {
  const startMin = agendaHourToMinutes(item.start)
  const endMin = agendaHourToMinutes(item.end)
  const top = ((startMin - range.value.startHour * 60) / 60) * HOUR_HEIGHT
  const height = Math.max(((endMin - startMin) / 60) * HOUR_HEIGHT, 24)
  return {
    top: `${top + BLOCK_GAP}px`,
    minHeight: `${height - BLOCK_GAP * 2}px`,
  }
}

// ── Indicador de "agora" (linha da hora atual sobre a coluna de hoje) ──
const todayIndex = computed(() => visibleDays.value.findIndex(d => d.key === todayKey.value))

const nowLine = computed(() => {
  if (todayIndex.value < 0) return null
  const startMin = range.value.startHour * 60
  const endMin = range.value.endHour * 60
  if (nowMinutes.value < startMin || nowMinutes.value > endMin) return null
  const top = ((nowMinutes.value - startMin) / 60) * HOUR_HEIGHT
  const n = visibleDays.value.length
  // Borda direita da coluna de hoje (acompanha o dia atual conforme a semana avança).
  const frac = (todayIndex.value + 1) / n
  return {
    top,
    // Posição no grid externo (eixo de 56px + grade dos dias). Ancora a borda direita
    // do relógio na linha vertical direita da coluna de hoje, com 4px de folga, pra ele
    // ficar totalmente contido dentro do dia atual (ver -translate-x-full no template).
    iconLeft: `calc(56px + (100% - 56px) * ${frac} - 8px)`,
  }
})
</script>

<template>
  <AgendaDayCarousel v-if="hasAny && isMobile" :days="days" />

  <div v-else-if="hasAny" class="shrink-0 overflow-x-auto">
    <div class="min-w-180 pb-3">
      <!-- Cabeçalho: dias da semana -->
      <div class="grid" :style="{ gridTemplateColumns: gridColumns }">
        <div />
        <div
          v-for="day in visibleDays"
          :key="day.key"
          class="px-2 py-2 text-center"
        >
          <span
            class="inline-flex items-center rounded-full px-2.5 py-0.5 text-sm font-semibold"
            :class="day.key === todayKey ? 'bg-primary text-inverted' : 'text-highlighted'"
          >
            {{ day.label }}
          </span>
        </div>
      </div>

      <!-- Corpo: eixo de horas + grade dos dias -->
      <div class="relative grid" :style="{ gridTemplateColumns: '56px 1fr' }">
        <!-- Eixo de horas -->
        <div class="relative" :style="{ height: `${gridHeight}px` }">
          <div
            v-for="(label, i) in hourLabels"
            :key="label"
            class="absolute -translate-y-1/2 right-2 text-xs text-muted tabular-nums"
            :style="{ top: `${i * HOUR_HEIGHT}px` }"
          >
            {{ label }}
          </div>
        </div>

        <!-- Grade dos dias (moldura com quinas arredondadas) -->
        <div
          class="relative grid border border-default rounded-lg overflow-hidden"
          :style="{ gridTemplateColumns: dayColumns }"
        >
        <!-- Colunas dos dias -->
        <div
          v-for="(day, dayIdx) in visibleDays"
          :key="day.key"
          class="relative"
          :class="{ 'bg-primary/5': day.key === todayKey, 'border-l border-default': dayIdx > 0 }"
          :style="{ height: `${gridHeight}px` }"
        >
          <!-- Linhas de grade por hora -->
          <div
            v-for="i in (range.endHour - range.startHour - 1)"
            :key="i"
            class="absolute inset-x-0 border-t border-default/60"
            :style="{ top: `${i * HOUR_HEIGHT}px` }"
          />

          <!-- Blocos de aula (viram link quando a aula tem turma) -->
          <component
            :is="item.classId ? NuxtLink : 'div'"
            v-for="(item, idx) in day.disciplines"
            :key="`${item.classId}-${idx}`"
            :to="item.classId ? `/classes/${item.classId}` : undefined"
            class="absolute inset-x-1 block rounded-md px-2 py-1 shadow-sm"
            :class="[
              colorFor(item.name),
              item.classId
                ? 'transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current'
                : '',
            ]"
            :style="blockStyle(item)"
          >
            <div class="text-xs font-semibold leading-tight wrap-break-word">{{ item.name }}</div>
            <div class="text-2xs opacity-80 tabular-nums">
              {{ formatAgendaHour(item.start) }} – {{ formatAgendaHour(item.end) }}
            </div>
            <div class="mt-0.5 flex items-center gap-1 text-2xs opacity-80">
              <UIcon
                :name="item.classroomName ? 'i-lucide-door-open' : 'i-lucide-wifi'"
                class="size-3 shrink-0"
              />
              <span class="wrap-break-word">{{ item.classroomName ?? 'Online' }}</span>
            </div>
          </component>
        </div>

        </div>

        <!-- Indicador de "agora": relógio marcando o horário atual, centrado sobre a
             linha vertical direita da coluna de hoje. Fica fora do container com
             overflow-hidden pra não ser cortado. -->
        <UIcon
          v-if="nowLine"
          name="i-lucide-clock"
          class="pointer-events-none absolute z-10 size-5 -translate-x-full -translate-y-1/2 text-primary"
          :style="{ top: `${nowLine.top}px`, left: nowLine.iconLeft }"
        />
      </div>
    </div>
  </div>

  <div v-else class="flex flex-col items-center justify-center gap-3 py-12 text-center">
    <UIcon name="i-lucide-calendar-x" class="size-8 text-muted" />
    <p class="text-sm text-muted">Nenhuma aula na sua agenda.</p>
  </div>
</template>
