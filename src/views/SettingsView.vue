<script setup lang="ts">
import { RouterLink } from 'vue-router'
import SampleBanner from '@/components/feedback/SampleBanner.vue'
import PlanSummary from '@/components/plan/PlanSummary.vue'
import DataTools from '@/components/settings/DataTools.vue'
import ProfileForm from '@/components/settings/ProfileForm.vue'
</script>

<template>
  <div class="page">
    <header class="page-head">
      <p class="eyebrow">设置</p>
      <h1>个人资料</h1>
      <p class="lede">身高、体重和目标决定后面的热量。营养比例在计算页调整，数据只保存在这台浏览器。</p>
    </header>
    <SampleBanner mode="ack" />
    <div class="settings-layout">
      <ProfileForm />
      <div class="stack sticky">
        <PlanSummary>
          <RouterLink class="btn btn-ghost" to="/plan">调整营养比例</RouterLink>
        </PlanSummary>
        <DataTools />
      </div>
    </div>
  </div>
</template>
