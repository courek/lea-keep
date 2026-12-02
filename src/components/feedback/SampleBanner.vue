<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { profileSummary } from '@/domain/format'
import { useProfileStore } from '@/stores/profile'

defineProps<{ mode: 'link' | 'ack' }>()

const profileStore = useProfileStore()
const summary = computed(() => profileSummary(profileStore.profile))
</script>

<template>
  <aside v-if="!profileStore.profile.customized" class="callout">
    <p class="callout-title">当前是示例资料</p>
    <p>现在按 {{ summary }} 计算。改成你自己的身高、体重和目标后，热量才有参考意义。</p>
    <div class="quick-row">
      <RouterLink v-if="mode === 'link'" class="btn btn-primary" to="/settings">填写我的数据</RouterLink>
      <button v-else type="button" class="btn btn-primary" @click="profileStore.acknowledge()">这就是我的数据</button>
    </div>
  </aside>
</template>
