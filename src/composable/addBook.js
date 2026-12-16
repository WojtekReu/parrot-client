import { ref } from 'vue'

const loadAddBook = () => {
  const book = ref({})
  const message = ref({})

  const addBook = async (form, file) => {
    const formData = new FormData()
    formData.append("file", file)
    formData.append("title", form.title)
    formData.append("author", form.author)
    message.value = {
      text: "Uploading book...",
      type: "loading",
    }

    await fetch(
      `${process.env.VUE_APP_API_URL}/books/upload`,
      {
        method: "POST",
        body: formData,
        credentials: "include",
      }
    )
      .then(response => {
        return response.json().then(data => ({ response, data }))
      })
      .then(({ response, data }) => {
        if (response.ok) {
          message.value.text = "Book uploaded successfully."
          message.value.type = "success"
          book.value = data
        } else {
          message.value.text = data.detail || "Unable to upload book."
          message.value.type = "error"
        }
      })
      .catch(err => {
        message.value.text = err.message
        message.value.type = "error"
      })
  }

  return { book, message, addBook }
}

export default loadAddBook
