<script setup lang="ts">
import { NuxtLink } from '#components'
import type { AgendaDay, AgendaDiscipline } from '~/types/agenda'

const props = defineProps<{
  days: AgendaDay[]
}>()

const carousel = useTemplateRef('carousel')
const now = useNow({ interval: 60_000 })

const todayKey = computed(() => agendaDayKey(now.value))
const visibleDays = computed(() => visibleAgendaDays(props.days))
const colors = computed(() => agendaColors(props.days))

// Domingo, e sábado sem aula, não têm slide: a agenda abre na segunda.
const startIndex = Math.max(0, visibleDays.value.findIndex(({ key }) => key === todayKey.value))
const current = ref(startIndex)

function isHappeningNow(dayKey: string, { start, end }: AgendaDiscipline) {
  if (dayKey !== todayKey.value) return false
  const minutes = now.value.getHours() * 60 + now.value.getMinutes()
  return minutes >= agendaHourToMinutes(start) && minutes < agendaHourToMinutes(end)
}
</script>

<template>
  <div class="flex flex-1 flex-col gap-4">
    <div
      class="grid gap-1"
      :style="{ gridTemplateColumns: `repeat(${visibleDays.length}, minmax(0, 1fr))` }"
      role="group"
      aria-label="Dias da semana"
    >
      <button
        v-for="(day, index) in visibleDays"
        :key="day.key"
        type="button"
        :aria-label="day.label"
        :aria-pressed="current === index"
        class="flex flex-col items-center gap-1 rounded-lg py-2 text-sm font-medium transition-colors"
        :class="current === index
          ? 'bg-primary text-inverted'
          : day.key === todayKey ? 'bg-primary/10 text-primary' : 'text-muted active:bg-elevated'"
        @click="() => { carousel?.emblaApi?.scrollTo(index) }"
      >
        {{ day.short }}
        <span class="size-1.5 rounded-full" :class="day.disciplines.length ? 'bg-current' : 'bg-transparent'" />
      </button>
    </div>

    <UCarousel
      ref="carousel"
      v-slot="{ item: day }"
      :items="visibleDays"
      :start-index="startIndex"
      :ui="{
        root: 'flex min-h-64 flex-1 flex-col',
        viewport: 'flex flex-1 flex-col',
        container: 'flex-1 items-stretch'
      }"
      @select="(index: number) => { current = index }"
    >
      <h2 class="flex items-center gap-2 text-lg font-semibold text-highlighted">
        {{ day.label }}
        <UBadge
          v-if="day.key === todayKey"
          label="Hoje"
          variant="subtle"
          size="sm"
        />
      </h2>

      <ul v-if="day.disciplines.length" class="mt-3 flex flex-col gap-3">
        <li v-for="(item, index) in day.disciplines" :key="`${item.classId}-${index}`">
          <component
            :is="item.classId ? NuxtLink : 'div'"
            :to="item.classId ? `/classes/${item.classId}` : undefined"
            class="flex gap-4 rounded-lg border-l-4 p-4"
            :class="colors.get(item.name)"
          >
            <span class="flex shrink-0 flex-col text-sm tabular-nums">
              <span class="font-semibold">{{ formatAgendaHour(item.start) }}</span>
              <span class="opacity-80">{{ formatAgendaHour(item.end) }}</span>
            </span>
            <span class="min-w-0 flex-1">
              <span class="block font-semibold wrap-break-word">{{ item.name }}</span>
              <span class="mt-1 flex items-center gap-1.5 text-sm opacity-80">
                <UIcon :name="item.classroomName ? 'i-lucide-door-open' : 'i-lucide-wifi'" class="size-4 shrink-0" />
                <span class="min-w-0 wrap-break-word">{{ item.classroomName ?? 'Online' }}</span>
              </span>
            </span>
            <UBadge
              v-if="isHappeningNow(day.key, item)"
              label="Agora"
              size="sm"
              class="self-start"
            />
          </component>
        </li>
      </ul>

      <div v-else class="flex flex-col items-center gap-3 py-12 text-center">
        <UIcon name="i-lucide-calendar-x" class="size-8 text-muted" />
        <p class="text-sm text-muted">
          Nenhuma aula neste dia.
        </p>
      </div>
    </UCarousel>
  </div>
</template>
