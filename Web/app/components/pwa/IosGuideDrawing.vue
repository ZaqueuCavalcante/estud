<script setup lang="ts">
export type GuideScene = 'toolbar-26' | 'toolbar' | 'toolbar-ipad' | 'toolbar-chrome' | 'menu-26' | 'share-sheet' | 'confirm' | 'confirm-26' | 'done'

const props = defineProps<{ scene: GuideScene }>()

// A folga em volta das barras deixa espaço para a onda do PwaIosGuideTouch, que cresce até r + 14.
const VIEW_BOXES: Record<GuideScene, string> = {
  'toolbar-26': '0 140 300 88',
  'toolbar': '0 140 300 92',
  'toolbar-ipad': '0 -10 300 70',
  'toolbar-chrome': '0 0 300 74',
  'menu-26': '0 0 300 220',
  'share-sheet': '0 8 300 212',
  'confirm': '0 8 300 148',
  'confirm-26': '0 8 300 206',
  'done': '0 0 300 220'
}

const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

const viewBox = computed(() => VIEW_BOXES[props.scene])
const ratio = computed(() => {
  const [, , w, h] = viewBox.value.split(' ').map(Number)
  return w! / h!
})

const id = useId()
const iconClip = `pwa-icon-${id}`
const shadow = `pwa-shadow-${id}`

const BLUE = '#007aff'
const TEXT = '#1c1c1e'
const GRAY = '#8e8e93'
const LINE = '#e5e5ea'
const FONT = '-apple-system, BlinkMacSystemFont, \'SF Pro Text\', \'Helvetica Neue\', Arial, sans-serif'

const SHARE_ICON = 'M8.5 9.5H7a1.5 1.5 0 0 0-1.5 1.5v8.5A1.5 1.5 0 0 0 7 21h10a1.5 1.5 0 0 0 1.5-1.5V11A1.5 1.5 0 0 0 17 9.5h-1.5M12 2.5v12M8.5 6 12 2.5 15.5 6'
const ADD_ICON = 'M6 3.5h12A2.5 2.5 0 0 1 20.5 6v12a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 18V6A2.5 2.5 0 0 1 6 3.5ZM12 8v8M8 12h8'
</script>

<template>
  <div class="@container-[size] w-full" :style="{ 'aspectRatio': ratio, '--ratio': ratio }">
    <svg
      :viewBox="viewBox"
      aria-hidden="true"
      class="mx-auto h-auto w-[min(100cqw,100cqh*var(--ratio))] overflow-hidden rounded-3xl"
      :font-family="FONT"
    >
      <defs>
        <clipPath :id="iconClip" clipPathUnits="objectBoundingBox">
          <rect width="1" height="1" rx=".23" />
        </clipPath>
        <filter
          :id="shadow"
          x="-30%"
          y="-60%"
          width="160%"
          height="260%"
        >
          <feDropShadow
            dx="0"
            dy="6"
            stdDeviation="8"
            flood-color="#000"
            flood-opacity=".18"
          />
        </filter>
      </defs>

      <g v-if="scene === 'toolbar-26'">
        <circle
          cx="36"
          cy="184"
          r="21"
          fill="#fff"
          :filter="`url(#${shadow})`"
        />
        <path
          d="M39 176l-8 8 8 8"
          fill="none"
          :stroke="TEXT"
          stroke-width="2.4"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <rect
          x="64"
          y="163"
          width="170"
          height="42"
          rx="21"
          fill="#fff"
          :filter="`url(#${shadow})`"
        />
        <text
          x="149"
          y="189"
          text-anchor="middle"
          font-size="14"
          :fill="TEXT"
        >estud.com.br</text>
        <circle
          cx="262"
          cy="184"
          r="21"
          fill="#fff"
          :filter="`url(#${shadow})`"
        />
        <circle
          cx="253"
          cy="184"
          r="2.6"
          :fill="TEXT"
        />
        <circle
          cx="262"
          cy="184"
          r="2.6"
          :fill="TEXT"
        />
        <circle
          cx="271"
          cy="184"
          r="2.6"
          :fill="TEXT"
        />
        <PwaIosGuideTouch :x="262" :y="184" :r="23" />
      </g>

      <g v-if="scene === 'toolbar'">
        <rect
          x="0"
          y="112"
          width="300"
          height="120"
          fill="#f7f7f8"
        />
        <line
          x1="0"
          y1="112"
          x2="300"
          y2="112"
          :stroke="LINE"
        />
        <g
          fill="none"
          :stroke="BLUE"
          stroke-width="2.2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M42 180l-8 8 8 8" />
          <path d="M92 180l8 8-8 8" :stroke="GRAY" opacity=".5" />
          <path :d="SHARE_ICON" transform="translate(136 172) scale(1.15)" />
          <path d="M193 180c4-2 8-2 12 1v16c-4-3-8-3-12-1Zm12 1c4-3 8-3 12-1v16c-4-2-8-2-12 1" />
          <rect
            x="248"
            y="182"
            width="14"
            height="14"
            rx="3"
          />
          <path d="M253 182v-3a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-3" />
        </g>
        <PwaIosGuideTouch :x="150" :y="186" :r="22" />
      </g>

      <g v-if="scene === 'toolbar-ipad'">
        <path d="M0 18A18 18 0 0 1 18 0h264a18 18 0 0 1 18 18v42H0Z" fill="#f7f7f8" />
        <line
          x1="0"
          y1="60"
          x2="300"
          y2="60"
          :stroke="LINE"
        />
        <g
          fill="none"
          :stroke="BLUE"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <rect
            x="12"
            y="22"
            width="18"
            height="15"
            rx="3"
          />
          <path d="M18 22v15" />
          <path d="M46 23l-6 6.5 6 6.5" />
        </g>
        <rect
          x="60"
          y="14"
          width="150"
          height="32"
          rx="10"
          fill="#e9e9ee"
        />
        <text
          x="135"
          y="35"
          text-anchor="middle"
          font-size="12"
          :fill="TEXT"
        >estud.com.br</text>
        <path
          :d="SHARE_ICON"
          transform="translate(222 17) scale(.9)"
          fill="none"
          :stroke="BLUE"
          stroke-width="2.2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <PwaIosGuideTouch :x="233" :y="28" :r="17" />
        <g
          fill="none"
          :stroke="BLUE"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M262 22v14M255 29h14" />
          <rect
            x="278"
            y="25"
            width="11"
            height="11"
            rx="2.5"
          />
          <path d="M282 25v-2a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-2" />
        </g>
      </g>

      <g v-if="scene === 'toolbar-chrome'">
        <path d="M0 18A18 18 0 0 1 18 0h264a18 18 0 0 1 18 18v56H0Z" fill="#f7f7f8" />
        <line
          x1="0"
          y1="74"
          x2="300"
          y2="74"
          :stroke="LINE"
        />
        <rect
          x="14"
          y="18"
          width="272"
          height="40"
          rx="20"
          fill="#e9e9ee"
        />
        <path
          d="M44 34v-3a5 5 0 0 1 10 0v3M42 34h14v10H42Z"
          fill="none"
          :stroke="GRAY"
          stroke-width="1.8"
          stroke-linejoin="round"
        />
        <text
          x="64"
          y="43"
          font-size="14"
          :fill="TEXT"
        >estud.com.br</text>
        <path
          :d="SHARE_ICON"
          transform="translate(249 25) scale(.95)"
          fill="none"
          :stroke="TEXT"
          stroke-width="2.2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <PwaIosGuideTouch :x="260" :y="38" :r="20" />
      </g>

      <g v-if="scene === 'menu-26'">
        <rect
          width="300"
          height="220"
          rx="18"
          fill="#d9d4d6"
        />
        <rect
          x="26"
          y="12"
          width="248"
          height="196"
          rx="24"
          fill="#fff"
          :filter="`url(#${shadow})`"
        />
        <g font-size="14" :fill="TEXT">
          <text x="46" y="48" font-weight="600">Compartilhar</text>
          <text x="46" y="94">Adicionar aos Favoritos</text>
          <text x="46" y="140">Buscar na Página</text>
          <text x="46" y="186">Nova Aba</text>
        </g>
        <g
          fill="none"
          :stroke="TEXT"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path :d="SHARE_ICON" transform="translate(240 31) scale(.8)" />
          <path d="M250 80l3 6 6.5 1-4.7 4.6 1.1 6.4-5.9-3.1-5.9 3.1 1.1-6.4-4.7-4.6 6.5-1Z" />
          <circle cx="248" cy="134" r="6" />
          <path d="M252.5 138.5 257 143" />
          <path d="M250 175v14M243 182h14" />
        </g>
        <line
          x1="42"
          y1="70"
          x2="258"
          y2="70"
          :stroke="LINE"
        />
        <line
          x1="42"
          y1="116"
          x2="258"
          y2="116"
          :stroke="LINE"
        />
        <line
          x1="42"
          y1="162"
          x2="258"
          y2="162"
          :stroke="LINE"
        />
        <PwaIosGuideTouch
          :x="150"
          :y="43"
          :width="236"
          :height="44"
        />
      </g>

      <g v-if="scene === 'share-sheet'">
        <rect width="300" height="220" fill="#f2f2f7" />
        <image
          href="/pwa/apple-touch-icon.png"
          x="16"
          y="22"
          width="48"
          height="48"
          :clip-path="`url(#${iconClip})`"
        />
        <text
          x="76"
          y="42"
          font-size="14"
          font-weight="600"
          :fill="TEXT"
        >Estud</text>
        <text
          x="76"
          y="60"
          font-size="12"
          :fill="GRAY"
        >estud.com.br</text>
        <circle
          cx="272"
          cy="40"
          r="13"
          fill="#e3e3e8"
        />
        <path
          d="M267 35l10 10M277 35l-10 10"
          :stroke="GRAY"
          stroke-width="2"
          stroke-linecap="round"
        />
        <rect
          x="12"
          y="84"
          width="276"
          height="128"
          rx="12"
          fill="#fff"
        />
        <g font-size="14" :fill="TEXT">
          <text x="26" y="111">Copiar</text>
          <text x="26" y="154">Adicionar aos Favoritos</text>
          <text x="26" y="197" font-weight="600">Adicionar à Tela de Início</text>
        </g>
        <line
          x1="26"
          y1="127"
          x2="288"
          y2="127"
          :stroke="LINE"
        />
        <line
          x1="26"
          y1="170"
          x2="288"
          y2="170"
          :stroke="LINE"
        />
        <g
          fill="none"
          :stroke="TEXT"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <rect
            x="256"
            y="96"
            width="12"
            height="15"
            rx="2"
          />
          <path d="M260 96v-3a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-2" />
          <path d="M264 140l3 6 6.5 1-4.7 4.6 1.1 6.4-5.9-3.1-5.9 3.1 1.1-6.4-4.7-4.6 6.5-1Z" />
          <path :d="ADD_ICON" transform="translate(252 180) scale(.85)" />
        </g>
        <PwaIosGuideTouch
          :x="150"
          :y="191"
          :width="272"
          :height="40"
        />
      </g>

      <g v-if="scene === 'confirm' || scene === 'confirm-26'">
        <rect width="300" height="220" fill="#f2f2f7" />
        <text
          x="22"
          y="44"
          font-size="15"
          :fill="BLUE"
        >Cancelar</text>
        <text
          x="278"
          y="44"
          text-anchor="end"
          font-size="15"
          font-weight="700"
          :fill="BLUE"
        >Adicionar</text>
        <PwaIosGuideTouch
          :x="243"
          :y="39"
          :width="88"
          :height="38"
        />
        <rect
          x="12"
          y="66"
          width="276"
          height="78"
          rx="12"
          fill="#fff"
        />
        <image
          href="/pwa/apple-touch-icon.png"
          x="26"
          y="81"
          width="48"
          height="48"
          :clip-path="`url(#${iconClip})`"
        />
        <text
          x="88"
          y="102"
          font-size="16"
          :fill="TEXT"
        >Estud</text>
        <line
          x1="88"
          y1="112"
          x2="276"
          y2="112"
          :stroke="LINE"
        />
        <text
          x="88"
          y="132"
          font-size="12"
          :fill="GRAY"
        >estud.com.br</text>
        <g v-if="scene === 'confirm-26'">
          <rect
            x="12"
            y="156"
            width="276"
            height="46"
            rx="12"
            fill="#fff"
          />
          <text
            x="26"
            y="184"
            font-size="14"
            :fill="TEXT"
          >Abrir como App Web</text>
          <rect
            x="232"
            y="166"
            width="46"
            height="26"
            rx="13"
            fill="#34c759"
          />
          <circle
            cx="265"
            cy="179"
            r="11"
            fill="#fff"
          />
        </g>
      </g>

      <g v-if="scene === 'done'">
        <defs>
          <linearGradient
            :id="`${iconClip}-background`"
            x1="0"
            y1="0"
            x2="1"
            y2="1"
          >
            <stop offset="0" stop-color="#d9cffc" />
            <stop offset="1" stop-color="#a07ff6" />
          </linearGradient>
        </defs>
        <rect
          width="300"
          height="220"
          rx="18"
          :fill="`url(#${iconClip}-background)`"
        />
        <g fill="#fff" fill-opacity=".55">
          <rect
            v-for="i in 9"
            :key="i"
            :x="38 + ((i - 1) % 4) * 62"
            :y="16 + Math.floor((i - 1) / 4) * 66"
            width="48"
            height="48"
            rx="11"
          />
        </g>
        <circle
          cx="124"
          cy="172"
          r="32"
          fill="#fff"
          opacity=".5"
        >
          <animate
            v-if="!reducedMotion"
            attributeName="opacity"
            values=".6;.1;.6"
            dur="1.8s"
            repeatCount="indefinite"
          />
        </circle>
        <image
          href="/pwa/apple-touch-icon.png"
          x="100"
          y="148"
          width="48"
          height="48"
          :clip-path="`url(#${iconClip})`"
        />
        <text
          x="124"
          y="212"
          text-anchor="middle"
          font-size="12"
          font-weight="600"
          fill="#ffffff"
        >Estud</text>
      </g>
    </svg>
  </div>
</template>
