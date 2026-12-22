<script setup lang="ts">
import { computed, ref } from 'vue'
import { clearLocalSnapshot, localSnapshotHasData, readLocalSnapshot } from '@/storage/snapshot'
import { replaceAll } from '@/stores/persist'
import { useToastStore } from '@/stores/toast'

const toast = useToastStore()
const dismissed = ref(false)
const local = readLocalSnapshot()
const visible = computed(() => !dismissed.value && local !== null && localSnapshotHasData(local))

function importLocal() {
  if (!local) return
  replaceAll(local)
  clearLocalSnapshot()
  dismissed.value = true
  toast.show('已把这台浏览器里的旧数据导入当前账号')
}

function skip() {
  dismissed.value = true
}
</script>

<template>
  <aside v-if="visible" class="callout">
    <p class="callout-title">发现这台浏览器里的旧数据</p>
    <p>以前的记录还留在本地。导入后会写入当前账号，并覆盖账号里现有的内容。</p>
    <div class="quick-row">
      <button type="button" class="btn btn-primary" @click="importLocal">导入到当前账号</button>
      <button type="button" class="btn btn-ghost" @click="skip">先不导入</button>
    </div>
  </aside>
</template>
