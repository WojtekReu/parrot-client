import { ref } from 'vue'

const createBookProcessor = () => {
  const error = ref(null)

  const processBook = async bookId => {
    error.value = null

    try {
      const response = await fetch(
        `${process.env.VUE_APP_API_URL}/books/${bookId}/process`,
        {
          method: 'POST',
          credentials: 'include',
        }
      )

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`)
      }

      return true
    } catch (err) {
      error.value = err.message
      return false
    }
  }

  return { processBook, error }
}

export default createBookProcessor