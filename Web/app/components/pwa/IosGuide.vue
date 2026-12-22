<script setup lang="ts">
import type { GuideScene } from './IosGuideDrawing.vue'
import type { IosBrowser } from '~/utils/ios-browser'

interface Step {
  scene: GuideScene
  title: string
}

const { iosBrowser, iosDevice, iosGuideOpen: open } = usePwaInstall()

const ADD_TO_HOME: Step = { scene: 'share-sheet', title: 'Escolha "Adicionar à Tela de Início"' }
const CONFIRM: Step = { scene: 'confirm', title: 'Por fim, toque em "Adicionar"' }
const DONE: Step = { scene: 'done', title: 'Pronto!' }

const STEPS: Record<Exclude<IosBrowser, 'in-app' | 'other'>, Step[]> = {
  'safari-26': [
    { scene: 'toolbar-26', title: 'Toque em •••' },
    { scene: 'menu-26', title: 'Depois em "Compartilhar"' },
    ADD_TO_HOME,
    { scene: 'confirm-26', title: 'Por fim, toque em "Adicionar"' }
  ],
  'safari': [{ scene: 'toolbar', title: 'Toque em Compartilhar' }, ADD_TO_HOME, CONFIRM],
  'safari-ipad': [{ scene: 'toolbar-ipad', title: 'Toque em Compartilhar' }, ADD_TO_HOME, CONFIRM],
  'chrome': [{ scene: 'toolbar-chrome', title: 'Toque em Compartilhar' }, ADD_TO_HOME, CONFIRM]
}

const steps = computed(() =>
  iosBrowser.value === 'in-app' || iosBrowser.value === 'other' ? null : STEPS[iosBrowser.value]
)

const shortScreen = useMediaQuery('(max-height: 639px)')

const slides = computed(() => {
  const numbered = (steps.value ?? []).map((step, i) => ({ ...step, number: i + 1 }))
  const perSlide = shortScreen.value ? 1 : 2
  const groups = []
  for (let i = 0; i < numbered.length; i += perSlide) groups.push(numbered.slice(i, i + perSlide))
  return [...groups, [{ ...DONE, number: 0 }]]
})

const carousel = useTemplateRef('carousel')
const current = ref(0)
const isLast = computed(() => current.value === slides.value.length - 1)

watch(open, () => {
  current.value = 0
})

function next() {
  if (isLast.value) open.value = false
  else carousel.value?.emblaApi?.scrollNext()
}

const { copy, copied } = useClipboard({ copiedDuring: 2500, legacy: true })

function copyLink() {
  copy(`${location.origin}/login`)
}
</script>

<template>
  <UModal
    v-model:open="open"
    fullscreen
    :title="`Instale o Estud no ${iosDevice}`"
    description="Passo a passo para colocar o Estud na tela de início"
    :ui="{ description: 'sr-only', body: 'flex flex-col' }"
  >
    <template #body>
      <div v-if="!steps" class="mx-auto flex w-full max-w-sm flex-col items-center gap-5 pt-6 text-center">
        <span class="grid size-20 place-items-center rounded-full bg-primary/10 text-primary">
          <UIcon name="i-lucide-compass" class="size-10" />
        </span>
        <p class="text-xl font-semibold text-highlighted">
          Abra no Safari para instalar
        </p>
        <p class="text-muted">
          {{ iosBrowser === 'in-app' ? 'Por aqui não dá para instalar.' : 'Neste navegador o caminho é outro; pelo Safari é mais fácil.' }}
          Copie o link, abra o Safari e cole na barra de endereço.
        </p>
        <UButton
          size="xl"
          block
          :icon="copied ? 'i-lucide-check' : 'i-lucide-copy'"
          :label="copied ? 'Link copiado!' : 'Copiar link'"
          @click="() => { copyLink() }"
        />
      </div>

      <div v-else class="mx-auto flex min-h-0 w-full max-w-sm flex-1 flex-col">
        <UCarousel
          ref="carousel"
          v-slot="{ item: slide }"
          :items="slides"
          dots
          :ui="{
            root: 'flex min-h-0 flex-1 flex-col pb-8',
            viewport: 'min-h-0 flex-1',
            container: 'h-full items-stretch',
            item: 'basis-full',
            dots: 'bottom-0'
          }"
          @select="(i: number) => { current = i }"
        >
          <div class="flex h-full flex-col gap-6 px-1" :class="{ 'justify-center': slide[0]?.scene === 'done' }">
            <div v-for="step in slide" :key="step.scene" class="flex min-h-0 flex-col gap-3">
              <div class="flex shrink-0 items-center gap-3">
                <span
                  v-if="step.number"
                  class="grid size-8 shrink-0 place-items-center rounded-full bg-primary font-semibold text-inverted"
                >
                  {{ step.number }}
                </span>
                <UIcon v-else name="i-lucide-circle-check" class="size-8 shrink-0 text-primary" />
                <p class="text-lg font-semibold text-highlighted">
                  {{ step.title }}
                </p>
              </div>
              <PwaIosGuideDrawing :scene="step.scene" class="min-h-0" />
              <p v-if="step.scene === 'done'" class="text-center text-muted">
                Abra o Estud pelo ícone na tela de início.
              </p>
            </div>
          </div>
        </UCarousel>
      </div>
    </template>

    <template v-if="steps" #footer>
      <div class="mx-auto flex w-full max-w-sm flex-col gap-3">
        <p class="text-center text-sm text-muted">
          No app você precisa entrar de novo. Se ainda não tem senha, crie uma em "Esqueci minha senha".
        </p>
        <div class="flex gap-3">
          <UButton
            v-if="current > 0"
            size="xl"
            icon="i-lucide-chevron-left"
            color="neutral"
            variant="subtle"
            aria-label="Passo anterior"
            @click="() => { carousel?.emblaApi?.scrollPrev() }"
          />
          <UButton
            size="xl"
            class="flex-1 justify-center"
            :label="isLast ? 'Entendi' : 'Próximo'"
            :trailing-icon="isLast ? 'i-lucide-check' : 'i-lucide-chevron-right'"
            @click="() => { next() }"
          />
        </div>
      </div>
    </template>
  </UModal>
</template>
