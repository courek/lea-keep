<script setup lang="ts">
import { ref } from 'vue'
import ConfirmDialog from '@/components/feedback/ConfirmDialog.vue'
import { todayISO } from '@/domain/dates'
import { MAX_IMPORT_BYTES } from '@/domain/limits'
import { parseSnapshot } from '@/domain/validate'
import type { Snapshot } from '@/domain/types'
import { collectSnapshot, replaceAll, resetAll } from '@/stores/persist'
import { useToastStore } from '@/stores/toast'

const toast = useToastStore()
const dialog = ref<'import' | 'clear' | null>(null)
const pending = ref<Snapshot | null>(null)

function exportData() {
  const blob = new Blob([JSON.stringify(collectSnapshot(), null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `lea-keep-${todayISO()}.json`
  link.click()
  URL.revokeObjectURL(url)
  toast.show('已导出备份')
}

async function onFile(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  if (file.size > MAX_IMPORT_BYTES) {
    toast.show('文件超过 2MB，无法导入')
    return
  }
  try {
    const parsed = parseSnapshot(JSON.parse(await file.text()) as unknown)
    if (!parsed.ok) {
      toast.show(parsed.message)
      return
    }
    pending.value = parsed.snapshot
    dialog.value = 'import'
  } catch {
    toast.show('这个文件不是 JSON')
  }
}

function confirmImport() {
  if (!pending.value) return
  replaceAll(pending.value)
  pending.value = null
  dialog.value = null
  toast.show('已导入备份')
}

function confirmClear() {
  resetAll()
  dialog.value = null
  toast.show('已清空这台浏览器里的数据')
}
</script>

<template>
  <section class="card stack">
    <div>
      <h2>备份</h2>
      <p class="muted">换浏览器或清缓存前，先导出一份 JSON。导入会覆盖这台设备上的现有数据。</p>
    </div>
    <div class="quick-row">
      <button type="button" class="btn btn-primary" @click="exportData">导出 JSON</button>
      <label class="btn btn-ghost">
        导入 JSON
        <input type="file" accept="application/json,.json" hidden @change="onFile" />
      </label>
      <button type="button" class="btn btn-ghost" @click="dialog = 'clear'">清空数据</button>
    </div>
  </section>

  <ConfirmDialog
    :open="dialog === 'import'"
    title="用备份覆盖当前数据？"
    :message="`这份备份里有 ${pending?.meals.length ?? 0} 条饮食、${pending?.weights.length ?? 0} 条体重。当前页面上的数据会被换掉。`"
    confirm-label="导入"
    @cancel="dialog = null"
    @confirm="confirmImport"
  />
  <ConfirmDialog
    :open="dialog === 'clear'"
    title="清空全部数据？"
    message="这台浏览器里的个人资料、饮食和体重都会删掉，而且不能撤销。已经导出的文件还在。"
    confirm-label="清空"
    danger
    @cancel="dialog = null"
    @confirm="confirmClear"
  />
</template>
