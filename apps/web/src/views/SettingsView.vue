<script setup lang="ts">
import { RouterLink } from 'vue-router'
import SampleBanner from '@/components/feedback/SampleBanner.vue'
import PlanSummary from '@/components/plan/PlanSummary.vue'
import AccountCard from '@/components/settings/AccountCard.vue'
import DataTools from '@/components/settings/DataTools.vue'
import ProfileForm from '@/components/settings/ProfileForm.vue'
import ThemeCard from '@/components/settings/ThemeCard.vue'
</script>

<template>
  <div class="page">
    <header class="page-head">
      <p class="eyebrow">设置</p>
      <h1>设置</h1>
      <p class="lede">身体资料决定热量。账号和备份分开，换设备前先导出一份 JSON。</p>
    </header>
    <SampleBanner mode="ack" />

    <section class="settings-block">
      <div class="settings-layout">
        <ProfileForm />
        <div class="stack sticky">
          <PlanSummary>
            <RouterLink class="btn btn-ghost" to="/plan">调整营养比例</RouterLink>
          </PlanSummary>
        </div>
      </div>
    </section>

    <ThemeCard />

    <section class="settings-pair">
      <AccountCard />
      <DataTools />
    </section>
  </div>
</template>
