<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { contactGroupsApi } from '@shared/api/resources/public'
import ContactForm from '../components/ContactForm.vue'
import ContactGroups from '../components/ContactGroups.vue'
import PageLayout from '../components/PageLayout.vue'
import { useLoader } from '../composables/useLoader'
import { useDocumentTitle } from '../composables/usePageTitle'

const { t } = useI18n()
const title = computed(() => t('CONTACTS'))
useDocumentTitle(() => t('SEO_CONTACTS_TITLE'))

// The contact details Rails rendered, there only when this page was opened from the server. They stay on screen while
// the list loads and if it cannot be loaded, next to the form, which only the app has. So the list is not a
// `page: true` loader: that would keep the server's page, without the form.
const serverList = document.querySelector('#server-content .contact-cards')?.cloneNode(true) as Element | undefined

const { data, loading } = useLoader(async () => (await contactGroupsApi.list()).contact_groups ?? [])
</script>

<template>
  <PageLayout :heading="title" :breadcrumb="[{ name: title }]" :loading="loading && !serverList">
    <div class="contacts-layout">
      <div class="contacts-info">
        <p class="eyebrow">{{ t('CONTACT_EYEBROW') }}</p>
        <p class="contacts-intro">{{ t('CONTACT_INTRO') }}</p>
        <ContactGroups v-if="data || !serverList" :list="data ?? []" />
        <div v-else :ref="(element) => (element as Element | null)?.replaceChildren(serverList!)" />
      </div>

      <div class="contacts-form">
        <ContactForm />
      </div>
    </div>
  </PageLayout>
</template>

<style>
.contacts-layout {
  display: grid;
  gap: 40px;
}
.contacts-intro {
  margin-bottom: 28px;
  font-size: 1.05rem;
  color: var(--color-ink-soft);
}
.contacts-form {
  padding: 28px 24px;
  background: #fff;
  border: 1px solid var(--color-border);
}
@media (min-width: 992px) {
  .contacts-layout {
    grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
    gap: 64px;
    align-items: start;
  }
  .contacts-form {
    padding: 40px 48px;
  }
}
</style>
