const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')
const vm = require('node:vm')
const { ref } = require('vue')

const projectRoot = path.resolve(__dirname, '..')

const loadDetailView = () => {
  const file = fs.readFileSync(path.join(projectRoot, 'src/views/flashcard/DetailView.vue'), 'utf8')
  const script = file.match(/<script>([\s\S]*?)<\/script>/)[1]
    .replace(/^import .*$/gm, '')
    .replace('export default {', 'module.exports = {')
  const module = { exports: {} }
  const window = { location: '' }

  vm.runInNewContext(script, {
    module,
    Flashcard: {},
    FlashcardEdit: {},
    queryFlashcard: () => ({}),
    window,
  })

  return { component: module.exports, window }
}

const loadQueryFlashcard = ({ fetch, window }) => {
  const file = fs.readFileSync(path.join(projectRoot, 'src/composable/queryFlashcard.js'), 'utf8')
  const source = file
    .replace("import { APISettings } from '@/store'", 'const APISettings = __APISettings')
    .replace("import { ref } from 'vue'", 'const { ref } = __Vue')
    .replace('export default queryFlashcard', 'module.exports = queryFlashcard')
  const module = { exports: {} }

  vm.runInNewContext(source, {
    module,
    __APISettings: { APIUrl: 'https://api.example.test/api/v2' },
    __Vue: { ref },
    fetch,
    window,
  })

  return module.exports()
}

const successfulResponse = () => ({
  ok: true,
  status: 204,
  json: () => { throw new Error('204 responses do not have a JSON body') },
})

test('confirmation waits for deletion to finish and does not navigate by itself', async () => {
  let resolveDelete
  let completed = false
  const pendingDelete = new Promise(resolve => { resolveDelete = resolve })
  const { component, window } = loadDetailView()
  const confirmation = component.methods.deleteFlashcardConfirm.call({
    flashcard: { id: 7545 },
    deleteFlashcard: () => pendingDelete,
  }).then(() => { completed = true })

  await Promise.resolve()

  assert.equal(completed, false)
  assert.equal(window.location, '')

  resolveDelete()
  await confirmation
  assert.equal(completed, true)
})

test('successful deletion uses the flashcard DELETE endpoint and accepts an empty response', async () => {
  const window = { location: '' }
  let request
  const { error, deleteFlashcard } = loadQueryFlashcard({
    window,
    fetch: async (url, options) => {
      request = { url, options }
      return successfulResponse()
    },
  })

  await deleteFlashcard(7545)

  assert.equal(request.url, 'https://api.example.test/api/v2/flashcards/7545')
  assert.equal(request.options.method, 'DELETE')
  assert.equal(request.options.credentials, 'include')
  assert.equal(error.value, null)
  assert.equal(window.location, '/flashcards')
})

test('HTTP deletion failures remain on the detail page and are reported', async () => {
  const window = { location: '' }
  const { error, deleteFlashcard } = loadQueryFlashcard({
    window,
    fetch: async () => ({ ok: false, status: 500, statusText: 'Internal Server Error' }),
  })

  await deleteFlashcard(7545)

  assert.match(error.value, /500/)
  assert.equal(window.location, '')
})

test('network failures are reported without navigating away', async () => {
  const window = { location: '' }
  const { error, deleteFlashcard } = loadQueryFlashcard({
    window,
    fetch: async () => { throw new Error('Network unavailable') },
  })

  await deleteFlashcard(7545)

  assert.equal(error.value, 'Network unavailable')
  assert.equal(window.location, '')
})

test('retrying deletion clears a prior error before reporting success', async () => {
  const window = { location: '' }
  let attempt = 0
  const { error, deleteFlashcard } = loadQueryFlashcard({
    window,
    fetch: async () => {
      attempt += 1
      return attempt === 1
        ? { ok: false, status: 503, statusText: 'Service Unavailable' }
        : successfulResponse()
    },
  })

  await deleteFlashcard(7545)
  assert.ok(error.value)

  await deleteFlashcard(7545)

  assert.equal(error.value, null)
  assert.equal(window.location, '/flashcards')
})