<template>
  <h1>Books</h1>
  <div v-if="error">
    {{ error }}
  </div>
  <div v-if="processError">
    {{ processError }}
  </div>
  <div v-if="username">
    <div v-if="books.items && books.items.length > 0">
      <table class="book-list">
        <thead>
          <tr>
            <th>Pos</th>
            <th>Title</th>
            <th>Author</th>
            <th>Sentences</th>
            <th>Words</th>
            <th>Reading</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(book, index) in books.items" :key="book.id">
            <td>{{ index + 1 }}</td>
            <td><router-link :to="{ name: 'book', params: { id: book.id }}">{{ book.title }}</router-link></td>
            <td>{{ book.author }}</td>
            <td>{{ book.sentences_count }}</td>
            <td>{{ book.words_count }}</td>
            <td><input type="checkbox" :value="book.id" v-model="currentlyReading" @change="updateBook"></td>
            <td>
              <button v-if="book.status === 'loaded'" @click="startProcessing(book)">process</button>
              <span v-else>{{ book.status }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-else>
      You do not have any book yet.
    </div>
    <div class="link-box">
      <router-link to="/book/add">Add book</router-link>
    </div>
  </div>
  <div v-else>
    <div class="login-box"><router-link to="/login">Login</router-link></div>
    <div>Login to see your books</div>
  </div>
</template>

<script>
import getBooks from '@/composable/getBooks'
import getCurrentlyReading from '@/composable/getCurrentlyReading'
import createBookProcessor from '@/composable/processBook'
import updateCurrentlyReading from '@/composable/updateCurrentlyReading'
import Book from '@/components/book/Element'

export default {
  name: 'books',
  components: { Book },
  data() {
    return {
      currentlyReading: [],
      update: null,
      username: null,
    }
  },
  setup() {
    const { books, error, load } = getBooks(true)
    const { processBook: requestProcessBook, error: processError } = createBookProcessor()

    load()

    return { books, error, load, requestProcessBook, processError }
  },
  mounted() {
    const { currentlyReading, error, loadCurrentlyReading } = getCurrentlyReading()
    loadCurrentlyReading()
    this.currentlyReading = currentlyReading
    this.error = error
    const { update } = updateCurrentlyReading()
    this.update = update
    this.username = localStorage.getItem('username')
  },
  methods: {
    async updateBook(event) {
      this.update(event.target.value, event.target.checked)
    },
    async startProcessing(book) {
      if (await this.requestProcessBook(book.id)) {
        book.status = 'processing'
      }
    }
  }
}
</script>

<style>
.book-list {
  margin: 0 auto;
}
.link-box {
  margin: 30px 0 60px;
}
</style>