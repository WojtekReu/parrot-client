<template>
  <div class="content-medium">
    <div v-if="translation && translation.definition" class="text-left small">
      <div v-for="line in translation.definition.split('\n')">
        {{ line }}
      </div>
    </div>
    <div v-if="words.length > 0">
      <p class="text-center">WordNet definitions:</p>
      <ol>
        <li v-for="word in words" :key="word.id" class="word-element">
          <input type="radio" :value="word.id" v-model="pickedWordId">  {{ word.lem }} ({{ word.pos }}): {{ word.definition }}
        </li>
      </ol>
    </div>
    <div v-if="username">
      <div v-if="flashcards && flashcards.length > 0">
        <p class="text-center">Your flashcards</p>
        <div v-for="flashcard in flashcards" :key="flashcard.id" title="flashcard.keyword">
          {{ flashcard.keyword }} - {{ flashcard.translations.toString() }}
        </div>
      </div>
      <p class="text-center">Add flashcard</p>
      <form @submit="addFlascard">
        <div class="form-row">
          <label for="keyword" class="form-label mt-4 required">keyword</label>
          <input type="text" name="keyword" v-model="form.keyword" class="form-control">
        </div>
        <div class="form-row">
          <label for="translations" class="form-label mt-4 required">translations</label>
          <input type="text" name="translations" v-model="form.translations" class="form-control">
        </div>
        <p><span v-if="translationLoading" role="status">Translating...</span>&nbsp;</p>
        <div v-for="error in errors" class="invalid-feedback" style="display: block;">
          {{ error }}
        </div>
        <div v-if="message" class="valid-feedback" style="display: block;">{{ message }}</div>
        <div class="d-grid gap-2 mt-4">
          <input type="submit" value="save" class="btn btn-primary">
        </div>
      </form>
    </div>
    <div v-else>
      <div class="login-box"><router-link to="/login">Login</router-link></div>
      Login to add flashcard to your flashcards.
    </div>
  </div>
</template>

<script>
import { APISettings } from '@/store'
import loadFindFlashcards from '@/composable/findFlashcards'
import { ref } from 'vue'
import { useRouter } from 'vue-router'

export default {
  name: 'wordsSearch',
  computed: {
    phrase() {
      const query = this.$route.query.q
      return typeof query === 'string' ? query : ''
    }
  },
  data() {
    return {
      errors: [],
      flashcards: [],
      flashcard: null,
      form: {
        keyword: null,
        translations: null,
      },
      message: null,
      pickedWordId: null,
      translation: '',
      translationLoading: false,
      translationRequestId: 0,
      username: null,
      wordStr: '',
      words: [],
      maxSentencesNumber: 5,
    }
  },
  setup() {
    const error = ref(null)
  },
  mounted() {
    const router = useRouter()
    const query = router.currentRoute.value.query
    if (query.q) {
      this.form.keyword = this.wordStr = query.q
      this.username = localStorage.getItem("username")

      if (this.username) {
        this.loadFlashcards()
      }
    }
  },
  watch: {
    phrase: {
      immediate: true,
      async handler(phrase) {
        const requestId = ++this.translationRequestId
        this.translation = ''
        this.form.translations = ''
        this.error = ''
        this.translationLoading = !!phrase
        if (!phrase) return

        try {
          const response = await fetch(`${APISettings.APIUrl}/translation/translate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ source_language: 'en', destination_language: 'pl', phrase }),
          })
          if (!response.ok) throw new Error(`Translation failed (${response.status})`)
          const text = await response.text()
          if (this.translationRequestId !== requestId) return
          this.translation = response.headers.get('content-type')?.includes('application/json') ? JSON.parse(text) : text
          this.form.translations = typeof this.translation === 'string' ? this.translation : (this.translation?.translation ?? '')
        } catch (error) {
          if (this.translationRequestId === requestId) this.error = error.message
        } finally {
          if (this.translationRequestId === requestId) this.translationLoading = false
        }
      }
    }
  },
  methods: {
    async loadFlashcards() {
      const error = ref(null)
      const { flashcards, findFlashcards } = loadFindFlashcards(error)
      findFlashcards(this.wordStr)
      if (error.value) {
        this.errors.push(error)
      }
      this.flashcards = flashcards
    },
    async addFlascard(submitEvent) {
      submitEvent.preventDefault()
      this.errors = []
      this.message = null

      try {
        const response = await fetch(`${APISettings.APIUrl}/flashcards/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ keyword: this.form.keyword, translations: [this.form.translations] }),
          credentials: "include",
        })
        if (!response.ok) throw new Error(`Flashcard save failed (${response.status})`)

        this.flashcard = await response.json()
        const wordIds = this.words.map(word => word.id)
        try {
          const wordResponse = await fetch(`${APISettings.APIUrl}/flashcards/${this.flashcard.id}/words`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ disconnect_ids: [], word_ids: wordIds }),
          })
          if (!wordResponse.ok) throw new Error(`Word association failed (${wordResponse.status})`)
        } catch (error) {
          this.errors.push(error.message)
        }

        const sentenceResponse = await fetch(
          `${APISettings.APIUrl}/sentences/search?q=${encodeURIComponent(this.form.keyword)}`,
          { credentials: "include" }
        )
        if (!sentenceResponse.ok) throw new Error(`Sentence search failed (${sentenceResponse.status})`)

        const sentences = await sentenceResponse.json()
        const sentenceIds = sentences.slice(0, this.maxSentencesNumber).map(sentence => sentence.id)
        if (sentenceIds.length > 0) {
          const relationResponse = await fetch(`${APISettings.APIUrl}/flashcards/${this.flashcard.id}/sentences`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ disconnect_ids: [], sentence_ids: sentenceIds }),
            credentials: "include",
          })
          if (!relationResponse.ok) throw new Error(`Sentence association failed (${relationResponse.status})`)
        }

        this.message = `Saved translation '${this.flashcard.translations}' for word '${this.flashcard.keyword}' and ${sentenceIds.length} sentences.`
      } catch (error) {
        this.errors.push(error.message)
      }
    }
  },
}
</script>

<style>
.word-element {
  text-align: left;
}
</style>
