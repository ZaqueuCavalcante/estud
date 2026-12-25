<script setup lang="ts">
import { useDebounceFn } from '@vueuse/core'
import type { NavigationMenuItem, TableColumn } from '@nuxt/ui'
import type { InstitutionConfig } from '~/types/configs'
import type { ClassStudentItem, GetTeacherClassActivitiesOut, GetTeacherClassLessonsOut, GetTeacherClassOut, GetTeacherClassStudentsOut } from '~/types/classes'

const UAvatar = resolveComponent('UAvatar')
const UBadge = resolveComponent('UBadge')
const LimitValue = resolveComponent('LimitValue')

const props = defineProps<{ classId: string }>()

const config = useRuntimeConfig()
const route = useRoute()
const router = useRouter()

// "Turmas" não é link: pro professor as turmas vivem no grupo da sidebar, não
// numa página de listagem.
const breadcrumb = [
  { label: 'Turmas', to: '/my-classes', icon: 'i-lucide-presentation' },
  { label: 'Detalhes' },
]

const tabKeys = ['students', 'lessons', 'activities']
const initialTab = route.query.t as string
const activeTab = ref(tabKeys.includes(initialTab) ? initialTab : 'students')

function selectTab(tab: string) {
  activeTab.value = tab
  router.replace({ query: tab === 'students' ? {} : { t: tab } })
}

const tabs = computed(() => [[
  { label: 'Alunos', icon: 'i-lucide-users', active: activeTab.value === 'students', onSelect: () => { selectTab('students') } },
  { label: 'Aulas', icon: 'i-lucide-calendar-days', active: activeTab.value === 'lessons', onSelect: () => { selectTab('lessons') } },
  { label: 'Atividades', icon: 'i-lucide-clipboard-list', active: activeTab.value === 'activities', onSelect: () => { selectTab('activities') } },
]] satisfies NavigationMenuItem[][])

// Dados gerais da turma + horários — carregados ao entrar na página.
const { data, status, error } = await useFetch<GetTeacherClassOut>(
  `${config.public.backendUrl}/teachers/classes/${props.classId}`,
  { credentials: 'include', server: false },
)

// Cada tab tem endpoint próprio, chamado toda vez que a tab é acessada.
// Só a tab inicial carrega ao entrar na página.
const { data: studentsData, status: studentsStatus, refresh: refreshStudents } = await useFetch<GetTeacherClassStudentsOut>(
  `${config.public.backendUrl}/teachers/classes/${props.classId}/students`,
  { credentials: 'include', server: false, immediate: activeTab.value === 'students' },
)
const students = computed(() => studentsData.value?.students ?? [])

const { data: institutionConfig } = await useFetch<InstitutionConfig>(
  `${config.public.backendUrl}/institutions/config`,
  { credentials: 'include', server: false },
)

const noteLimit = computed(() => institutionConfig.value?.noteLimit ?? 7)
const frequencyLimit = computed(() => institutionConfig.value?.frequencyLimit ?? 70)

// Colunas estáveis (criadas uma vez). As cores de Nota/Frequência leem os
// limites reativos dentro da própria célula — que roda no render do UTable —
// então recolorem quando o config da instituição chega, sem recriar o array.
const studentColumns: TableColumn<ClassStudentItem>[] = [
  {
    accessorKey: 'name',
    header: 'Aluno',
    cell: ({ row }) => h('div', { class: 'flex items-center gap-2.5' }, [
      h(UAvatar, { src: row.original.photo ?? undefined, alt: row.original.name, size: '2xs' }),
      h('span', { class: 'font-medium text-highlighted' }, row.original.name),
    ]),
  },
  {
    accessorKey: 'averageGrade',
    header: 'Nota média',
    meta: { class: { th: 'text-right', td: 'text-right' } },
    cell: ({ row }) => {
      const grade = row.original.averageGrade
      return h(LimitValue, { label: grade.toFixed(1).replace('.', ','), below: grade < noteLimit.value })
    },
  },
  {
    accessorKey: 'averageAttendance',
    header: 'Frequência média',
    meta: { class: { th: 'text-right', td: 'text-right' } },
    cell: ({ row }) => {
      const attendance = row.original.averageAttendance
      return h(LimitValue, { label: `${Math.round(attendance)}%`, below: attendance < frequencyLimit.value })
    },
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => h(UBadge, {
      label: studentClassStatusLabels[row.original.status] ?? row.original.status,
      color: studentClassStatusColors[row.original.status] ?? 'neutral',
      variant: 'subtle',
    }),
  },
]

const lessonsSearch = ref('')
const appliedLessonsSearch = ref('')
const applyLessonsSearch = useDebounceFn((value: string) => {
  const search = value.trim()
  appliedLessonsSearch.value = search.length >= 3 ? search : ''
}, 300)
watch(lessonsSearch, (value) => { applyLessonsSearch(value) })

const { data: lessonsData, status: lessonsStatus, refresh: refreshLessons } = await useFetch<GetTeacherClassLessonsOut>(
  `${config.public.backendUrl}/teachers/classes/${props.classId}/lessons`,
  {
    credentials: 'include',
    server: false,
    immediate: activeTab.value === 'lessons',
    query: { search: computed(() => appliedLessonsSearch.value || undefined) },
  },
)
const lessons = computed(() => lessonsData.value?.lessons ?? [])

const { data: activitiesData, status: activitiesStatus, refresh: refreshActivities } = await useFetch<GetTeacherClassActivitiesOut>(
  `${config.public.backendUrl}/teachers/classes/${props.classId}/activities`,
  { credentials: 'include', server: false, immediate: activeTab.value === 'activities' },
)
const activities = computed(() => activitiesData.value?.activities ?? [])

watch(activeTab, (tab) => {
  if (tab === 'students') refreshStudents()
  else if (tab === 'lessons') refreshLessons()
  else if (tab === 'activities') refreshActivities()
})

const enrolledStudents = computed(() =>
  students.value.filter(s => s.status === 'Matriculado'),
)

const activityGroups = computed(() => groupActivitiesByNote(activities.value))
</script>

<template>
  <UDashboardPanel id="class-details">
    <template #header>
      <UDashboardNavbar>
        <template #title>
          <UBreadcrumb :items="breadcrumb" />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div v-if="!data && status !== 'error'" class="flex flex-1 items-center justify-center">
        <AppSpinner class="size-8" />
      </div>

      <div v-else-if="error || !data" class="flex flex-col items-center gap-4 py-12">
        <UIcon name="i-lucide-triangle-alert" class="size-16 text-muted" />
        <p class="text-muted text-sm">
          Turma não encontrada
        </p>
        <UButton icon="i-lucide-arrow-left" label="Voltar" to="/home" />
      </div>

      <div v-else class="flex flex-col gap-6 py-2">
        <div class="grid grid-cols-1 items-start gap-x-4 gap-y-1 sm:grid-cols-[1fr_auto]">
          <h1 class="order-1 text-2xl font-semibold tracking-tight text-highlighted sm:col-start-1 sm:row-start-1">
            {{ data.discipline }}
          </h1>
          <div class="order-2 flex flex-wrap items-center gap-x-6 gap-y-1 text-sm text-muted sm:col-start-1 sm:row-start-2">
            <span class="flex items-center gap-1.5">
              <UIcon name="i-lucide-calendar" class="size-4" />
              {{ data.period }}
            </span>
            <span class="flex items-center gap-1.5">
              <UIcon name="i-lucide-clock" class="size-4" />
              {{ formatClassWorkload(data.workload) }}
            </span>
          </div>
        </div>

        <!-- Horários -->
        <section class="flex flex-col gap-3">
          <div v-if="data.schedules.length" class="flex flex-wrap gap-2">
            <div
              v-for="(s, i) in data.schedules"
              :key="i"
              class="flex w-full flex-col gap-0.5 rounded-lg bg-elevated px-3 py-2 sm:w-auto"
            >
              <span
                class="flex items-center gap-1 text-sm font-medium"
                :class="s.teacher ? 'text-highlighted' : 'text-muted'"
              >
                <UIcon :name="s.teacher ? 'i-lucide-user-pen' : 'i-lucide-user-x'" class="size-3.5" />
                {{ s.teacher ?? 'Sem professor' }}
              </span>
              <span class="flex items-center gap-1 text-xs text-muted">
                <UIcon name="i-lucide-clock" class="size-3.5" />
                {{ formatClassSchedule(s) }}
              </span>
              <span
                class="flex items-center gap-1 text-xs"
                :class="s.classroom ? 'text-muted' : 'text-dimmed'"
              >
                <UIcon name="i-lucide-door-open" class="size-3.5" />
                {{ s.classroom ?? 'Sem sala' }}
              </span>
            </div>
          </div>
          <div v-else class="flex items-center gap-2 text-sm text-muted">
            <UIcon name="i-lucide-clock" class="size-4" />
            Nenhum horário cadastrado
          </div>
        </section>

        <UNavigationMenu :items="tabs" highlight class="-mx-1" />

        <!-- Alunos -->
        <section v-if="activeTab === 'students'" class="flex flex-col gap-3">
          <div v-if="studentsStatus === 'pending'" class="flex justify-center py-8">
            <AppSpinner class="size-6" />
          </div>
          <DataTable v-else :data="students" :columns="studentColumns">
            <template #empty>
              <TableEmptyState
                :loading="false"
                icon="i-lucide-users"
                message="Nenhum aluno matriculado"
              />
            </template>
          </DataTable>
        </section>

        <!-- Aulas -->
        <section v-else-if="activeTab === 'lessons'" class="flex flex-col gap-3">
          <UInput
            v-model="lessonsSearch"
            class="w-full sm:max-w-sm"
            :ui="{ base: 'h-8' }"
            icon="i-lucide-search"
            placeholder="Buscar no plano de aula..."
            :maxlength="100"
            :loading="lessonsStatus === 'pending'"
          >
            <template v-if="lessonsSearch" #trailing>
              <UButton
                icon="i-lucide-x"
                color="neutral"
                variant="link"
                class="p-0"
                aria-label="Limpar busca"
                @click="() => { lessonsSearch = ''; appliedLessonsSearch = '' }"
              />
            </template>
          </UInput>

          <div v-if="lessonsStatus === 'pending'" class="flex justify-center py-8">
            <AppSpinner class="size-6" />
          </div>
          <template v-else>
            <div v-if="lessons.length" class="flex flex-col divide-y divide-default">
              <div
                v-for="lesson in lessons"
                :key="lesson.id"
                class="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div class="flex flex-col gap-1">
                  <span class="text-sm text-highlighted">Aula {{ lesson.number }}</span>
                  <span class="text-xs text-muted">{{ formatClassLesson(lesson) }}</span>
                </div>

                <div class="flex items-center gap-2">
                  <UBadge
                    v-if="lesson.status === 'Finalized'"
                    :label="`${lesson.presentStudents.length} / ${enrolledStudents.length} presentes`"
                    color="neutral"
                    variant="subtle"
                    icon="i-lucide-user-check"
                  />
                  <UBadge
                    :label="classLessonStatusLabels[lesson.status] ?? lesson.status"
                    :color="classLessonStatusColors[lesson.status] ?? 'neutral'"
                    variant="subtle"
                  />
                  <UTooltip text="Ver detalhes">
                    <UButton
                      icon="i-lucide-arrow-right"
                      color="neutral"
                      variant="ghost"
                      size="sm"
                      :to="`/classes/${props.classId}/lessons/${lesson.id}`"
                      aria-label="Ver detalhes"
                    />
                  </UTooltip>
                </div>
              </div>
            </div>
            <TableEmptyState
              v-else-if="appliedLessonsSearch"
              :loading="false"
              icon="i-lucide-calendar-days"
              message="Nenhuma aula cadastrada"
              filtered
              not-found-message="Nenhuma aula encontrada com esse conteúdo no plano"
              @clear-filters="() => { lessonsSearch = ''; appliedLessonsSearch = '' }"
            />
            <TableEmptyState
              v-else
              :loading="false"
              icon="i-lucide-calendar-days"
              message="Nenhuma aula cadastrada"
            />
          </template>
        </section>

        <!-- Atividades -->
        <section v-else-if="activeTab === 'activities'" class="flex flex-col gap-3">
          <div v-if="activitiesStatus === 'pending'" class="flex justify-center py-8">
            <AppSpinner class="size-6" />
          </div>
          <template v-else>
            <div class="flex items-center gap-2">
              <UButton
                icon="i-lucide-plus"
                label="Atividade"
                size="sm"
                :to="`/classes/${props.classId}/activities/new`"
              />
            </div>

            <div v-if="activityGroups.length" class="flex flex-col gap-6">
              <section
                v-for="group in activityGroups"
                :key="group.note"
                class="flex flex-col gap-3"
              >
                <div class="flex items-center gap-2">
                  <h2 class="font-medium text-highlighted">
                    {{ group.note }}
                  </h2>
                  <span class="text-xs text-muted">
                    {{ group.activities.length }} {{ group.activities.length === 1 ? 'atividade' : 'atividades' }}
                  </span>
                </div>

                <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  <ActivitiesCardTeacher
                    v-for="activity in group.activities"
                    :key="activity.id"
                    :activity="activity"
                    :to="`/classes/${props.classId}/activities/${activity.id}`"
                  />
                </div>
              </section>
            </div>
            <TableEmptyState
              v-else
              :loading="false"
              icon="i-lucide-clipboard-list"
              message="Nenhuma atividade cadastrada"
            />
          </template>
        </section>
      </div>
    </template>
  </UDashboardPanel>
</template>
