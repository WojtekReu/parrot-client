<template>
  <div class="content-medium">
    <h1>Add book</h1>
    <p>Choose a txt file with the content of your book. Loading may take some time - be patient.</p>
    <form @submit="addBookAction">
      <div class="form-row">
        <label for="title" class="form-label mt-4 required">title</label>
        <input type="text" name="title" v-model="form.title" class="form-control" required>
      </div>
      <div class="form-row">
        <label for="author" class="form-label mt-4 required">author</label>
        <input type="text" name="author" v-model="form.author" class="form-control" required>
      </div>
      <div class="form-row">
        <label for="bookContent" class="form-label mt-4 required">book file</label>
        <input type="file" name="bookContent" accept=".txt,text/plain" @change="selectFile" class="form-control" required>
      </div>
      <div class="d-grid gap-2 mt-4">
        <input type="submit" value="upload book" class="btn btn-primary" :disabled="message.type === 'loading'">
      </div>
    </form>
    <div class="message">
      <div v-if="message.type === 'error'" class="invalid-feedback" style="display: block;">{{ message.text }}</div>
      <div v-if="message.type === 'success'" class="valid-feedback" style="display: block;">{{ message.text }}</div>
      <div v-if="message.type === 'loading'" class="valid"><img src="/img/Loading_icon.gif" class="loadingIcon" width="120px" height="80px">{{ message.text }}</div>
    </div>
  </div>
</template>

<script>
import loadAddBook from '@/composable/addBook'

export default {
  name: 'addBook',
  setup() {
    const { book, message, addBook } = loadAddBook()

    return { book, message, addBook }
  },
  data() {
    return {
      form: {
        title: '',
        author: ''
      },
      file: null
    }
  },
  methods: {
    async addBookAction(submitEvent) {
      submitEvent.preventDefault()
      await this.addBook(this.form, this.file)
    },
    selectFile(event) {
      this.file = event.target.files[0]
    }
  }
}
</script>

<style>
.message {
  margin-top: 30px;
}
</style>