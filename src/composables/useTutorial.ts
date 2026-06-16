import { ref, computed } from 'vue'

export interface TutorialStep {
  id: string
  title: string
  content: string
  target?: string
  position?: 'top' | 'bottom' | 'left' | 'right' | 'center'
}

const STORAGE_KEY = 'survival_game_tutorial_done'

const steps: TutorialStep[] = [
  {
    id: 'welcome',
    title: '🏕️ 欢迎来到荒野生存',
    content: '你将独自面对荒野的考验，每一步都关乎生死。接下来将快速了解生存所需的一切知识。',
    position: 'center',
  },
  {
    id: 'interface',
    title: '📊 认识界面',
    content: '界面分为三个核心区域：左侧「生存状态」实时显示你的生命、饥饿、口渴和资源；中间「行动」是你每回合可选的操作；右侧「事件日志」记录了所有发生的事情。',
    target: 'tutorial-status-panel',
    position: 'right',
  },
  {
    id: 'status',
    title: '❤️ 生存状态详解',
    content: '生命值归零即死亡。饥饿和口渴值越高越危险——达到 100 时你将无法继续生存。数值闪烁时代表已进入危险区（生命 ≤20% 或饥饿/口渴 ≥80%）。木材和石头是重要资源，部分行动需要消耗它们。',
    target: 'tutorial-status-panel',
    position: 'right',
  },
  {
    id: 'actions',
    title: '⚡ 行动规则',
    content: '每回合选择一个行动：采集木头/石头会消耗体力（生命减少、饥饿和口渴增加）；打猎可回复生命但增加饥饿和口渴，且需要消耗木材；喝水大幅降低口渴，但需要消耗木材烧水。按钮变灰说明资源不足或无法执行。',
    target: 'tutorial-action-buttons',
    position: 'left',
  },
  {
    id: 'logs',
    title: '📜 阅读事件日志',
    content: '每回合结束后会触发一个随机事件。日志用颜色和图标区分类型：✨ 绿色 = 好事；⚠️ 红色 = 坏事；🎲 黄色 = 特殊事件；📢 紫色 = 系统消息。仔细阅读日志可以帮助你判断下一步该做什么。',
    target: 'tutorial-event-log',
    position: 'left',
  },
  {
    id: 'death',
    title: '💀 死亡条件',
    content: '游戏在以下任一情况结束：生命值降至 0、饥饿值达到 100、口渴值达到 100。因此你需要平衡各项指标——不能只顾打猎而忘记喝水，也不能只采集资源而忽略饥饿。合理分配每回合的行动是生存的关键！',
    position: 'center',
  },
]

export function useTutorial() {
  const currentIndex = ref(0)
  const isVisible = ref(false)

  const tutorialDone = ref(false)

  function loadTutorialState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      tutorialDone.value = saved === 'true'
    } catch {
      tutorialDone.value = false
    }
  }

  function saveTutorialDone() {
    tutorialDone.value = true
    try {
      localStorage.setItem(STORAGE_KEY, 'true')
    } catch {
      // ignore
    }
  }

  function startTutorial() {
    currentIndex.value = 0
    isVisible.value = true
  }

  function skipTutorial() {
    isVisible.value = false
    saveTutorialDone()
  }

  function nextStep() {
    if (currentIndex.value < steps.length - 1) {
      currentIndex.value++
    } else {
      skipTutorial()
    }
  }

  function prevStep() {
    if (currentIndex.value > 0) {
      currentIndex.value--
    }
  }

  function goToStep(index: number) {
    if (index >= 0 && index < steps.length) {
      currentIndex.value = index
    }
  }

  const currentStep = computed(() => steps[currentIndex.value])
  const isFirstStep = computed(() => currentIndex.value === 0)
  const isLastStep = computed(() => currentIndex.value === steps.length - 1)
  const totalSteps = computed(() => steps.length)
  const progress = computed(() => ((currentIndex.value + 1) / steps.length) * 100)

  loadTutorialState()

  if (!tutorialDone.value) {
    isVisible.value = true
  }

  return {
    steps,
    currentIndex,
    currentStep,
    isVisible,
    isFirstStep,
    isLastStep,
    totalSteps,
    progress,
    tutorialDone,
    startTutorial,
    skipTutorial,
    nextStep,
    prevStep,
    goToStep,
  }
}
