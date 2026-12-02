<script setup lang="ts">
import SampleBanner from '@/components/feedback/SampleBanner.vue'
import MacroEditor from '@/components/plan/MacroEditor.vue'
import PlanSummary from '@/components/plan/PlanSummary.vue'
</script>

<template>
  <div class="page">
    <header class="page-head">
      <p class="eyebrow">计算</p>
      <h1>热量与营养</h1>
      <p class="lede">上面是一天能吃的热量。它等于每天消耗减去你设的缺口。蛋白质和脂肪按体重，主食吃剩下的。</p>
    </header>
    <SampleBanner mode="link" />
    <div class="split">
      <PlanSummary />
      <MacroEditor />
    </div>
    <details class="card details">
      <summary>这些数字怎么来的</summary>
      <p>基础代谢 = 体重 × 24 × 性别系数 × 体脂系数。男是 1，女是 0.9。体脂 14% 以下是 1，14%～20% 是 0.95，20% 及以上是 0.9。</p>
      <p>行为代谢 = 基础代谢 × 活跃度。懒人 0.2，清闲办公 0.3，上班加一节训练 0.45，私人教练 0.55，每天训练两小时以上 0.8。每天消耗 = 基础代谢 + 行为代谢。</p>
      <p>一天能吃的 = 每天消耗 + 你设的盈余或缺口。减脂少 300 或 500，增肌多 100 到 150。</p>
      <p>蛋白质按每公斤体重。脂肪固定每公斤 0.8 克，每克 9 千卡。碳水吃掉剩下的热量，每克 4 千卡。</p>
      <p>公式按成人估算，只供自己记录，不能替代医生或营养师的建议。</p>
    </details>
  </div>
</template>
