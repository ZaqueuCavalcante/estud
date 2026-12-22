<script setup lang="ts">
const props = withDefaults(defineProps<{
  x: number
  y: number
  r?: number
  width?: number
  height?: number
}>(), { r: 20, width: 0, height: 0 })

const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

const box = computed(() => ({
  x: props.x - props.width / 2,
  y: props.y - props.height / 2,
  width: props.width,
  height: props.height,
  rx: Math.min(14, props.height / 2)
}))
</script>

<template>
  <g pointer-events="none">
    <template v-if="width">
      <rect
        v-bind="box"
        fill="#7d52f4"
        fill-opacity=".1"
        stroke="#7d52f4"
        stroke-width="3"
      >
        <animate
          v-if="!reducedMotion"
          attributeName="stroke-opacity"
          values="1;.35;1"
          dur="1.4s"
          repeatCount="indefinite"
        />
      </rect>
    </template>
    <template v-else>
      <circle
        v-if="!reducedMotion"
        :cx="x"
        :cy="y"
        :r="r"
        fill="#7d52f4"
        opacity=".4"
      >
        <animate
          attributeName="r"
          :values="`${r};${r + 14}`"
          dur="1.4s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="opacity"
          values=".45;0"
          dur="1.4s"
          repeatCount="indefinite"
        />
      </circle>
      <circle
        :cx="x"
        :cy="y"
        :r="r"
        fill="none"
        stroke="#7d52f4"
        stroke-width="3"
      />
    </template>
  </g>
</template>
