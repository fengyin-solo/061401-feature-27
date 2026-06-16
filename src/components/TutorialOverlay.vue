<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import type { TutorialStep } from '@/composables/useTutorial'

interface Props {
  step: TutorialStep
  isFirst: boolean
  isLast: boolean
  currentIndex: number
  totalSteps: number
}

const props = defineProps<Props>()

const emit = defineEmits<{
  next: []
  prev: []
  skip: []
  goTo: [index: number]
}>()

const targetRect = ref<DOMRect | null>(null)
const tooltipStyle = computed(() => {
  if (props.step.position === 'center') return {}
  if (!targetRect.value) return {}

  const rect = targetRect.value
  const gap = 16

  switch (props.step.position) {
    case 'right':
      return {
        left: `${rect.right + gap}px`,
        top: `${rect.top}px`,
      }
    case 'left':
      return {
        right: `${window.innerWidth - rect.left + gap}px`,
        top: `${rect.top}px`,
      }
    case 'bottom':
      return {
        top: `${rect.bottom + gap}px`,
        left: `${rect.left}px`,
      }
    case 'top':
      return {
        bottom: `${window.innerHeight - rect.top + gap}px`,
        left: `${rect.left}px`,
      }
    default:
      return {}
  }
})

const spotlightStyle = computed(() => {
  if (props.step.position === 'center' || !targetRect.value) return {}
  const rect = targetRect.value
  const padding = 8
  return {
    left: `${rect.left - padding}px`,
    top: `${rect.top - padding}px`,
    width: `${rect.width + padding * 2}px`,
    height: `${rect.height + padding * 2}px`,
  }
})

function updateTargetRect() {
  if (!props.step.target || props.step.position === 'center') {
    targetRect.value = null
    return
  }
  const el = document.querySelector(`[data-tutorial="${props.step.target}"]`)
  if (el) {
    targetRect.value = el.getBoundingClientRect()
  }
}

watch(() => props.currentIndex, async () => {
  await nextTick()
  updateTargetRect()
})

onMounted(() => {
  updateTargetRect()
  window.addEventListener('resize', updateTargetRect)
})

onUnmounted(() => {
  window.removeEventListener('resize', updateTargetRect)
})
</script>

<template>
  <Teleport to="body">
    <div class="fixed inset-0 z-[100] pointer-events-auto animate-tutorial-appear">
      <div class="absolute inset-0 bg-black/70 backdrop-blur-sm"></div>

        <div
          v-if="targetRect && step.position !== 'center'"
          class="absolute rounded-xl border-2 border-emerald-400/80 shadow-[0_0_20px_rgba(52,211,153,0.3)] transition-all duration-300 z-[101] pointer-events-none"
          :style="spotlightStyle"
        ></div>

        <div
          :class="[
            step.position === 'center'
              ? 'absolute inset-0 flex items-center justify-center p-4'
              : 'absolute max-w-sm z-[102]',
            step.position === 'center' ? '' : '',
          ]"
          :style="step.position === 'center' ? {} : tooltipStyle"
        >
          <div class="bg-game-card rounded-2xl p-6 border border-emerald-500/30 shadow-2xl shadow-emerald-500/10 w-full animate-tutorial-appear">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-lg font-bold text-white">{{ step.title }}</h3>
              <span class="text-xs text-gray-500 tabular-nums">{{ currentIndex + 1 }} / {{ totalSteps }}</span>
            </div>

            <p class="text-gray-300 text-sm leading-relaxed mb-6">{{ step.content }}</p>

            <div class="flex items-center gap-1 mb-5">
              <button
                v-for="i in totalSteps"
                :key="i"
                @click="emit('goTo', i - 1)"
                :class="[
                  'h-1.5 rounded-full transition-all duration-200 cursor-pointer',
                  i - 1 === currentIndex
                    ? 'w-6 bg-emerald-400'
                    : i - 1 < currentIndex
                      ? 'w-3 bg-emerald-600/60 hover:bg-emerald-500/80'
                      : 'w-3 bg-gray-700 hover:bg-gray-600',
                ]"
              ></button>
            </div>

            <div class="flex items-center justify-between">
              <button
                @click="emit('skip')"
                class="text-gray-500 hover:text-gray-300 text-sm transition-colors cursor-pointer"
              >
                跳过引导
              </button>
              <div class="flex items-center gap-2">
                <button
                  v-if="!isFirst"
                  @click="emit('prev')"
                  class="px-4 py-2 rounded-lg text-sm text-gray-300 bg-gray-800 hover:bg-gray-700 transition-all cursor-pointer"
                >
                  上一步
                </button>
                <button
                  @click="emit('next')"
                  class="px-5 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer"
                  :class="isLast
                    ? 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white hover:scale-[1.02] active:scale-[0.98]'
                    : 'bg-emerald-600/80 hover:bg-emerald-500/90 text-white'"
                >
                  {{ isLast ? '开始生存！' : '下一步' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
  </Teleport>
</template>

