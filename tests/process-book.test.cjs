const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')
const vm = require('node:vm')
const { ref } = require('vue')

const projectRoot = path.resolve(__dirname, '..')

const loadBookProcessor = fetch => {
  const file = fs.readFileSync(path.join(projectRoot, 'src/composable/processBook.js'), 'utf8')
  const source = file
    .replace("import { ref } from 'vue'", 'const { ref } = __Vue')
    .replace('export default createBookProcessor', 'module.exports = createBookProcessor')
  const module = { exports: {} }

  vm.runInNewContext(source, {
    module,
    __Vue: { ref },
    fetch,
    process: { env: { VUE_APP_API_URL: 'https://api.example.test/api/v2' } },
  })

  return module.exports()
}

test('book processing sends an authenticated POST request', async () => {
  let request
  const { processBook } = loadBookProcessor(async (url, options) => {
    request = { url, options }
    return { ok: true, status: 200 }
  })

  assert.equal(await processBook(42), true)
  assert.equal(request.url, 'https://api.example.test/api/v2/books/42/process')
  assert.equal(request.options.method, 'POST')
  assert.equal(request.options.credentials, 'include')
})

test('book processing exposes API errors', async () => {
  const { processBook, error } = loadBookProcessor(async () => ({ ok: false, status: 500 }))

  assert.equal(await processBook(42), false)
  assert.equal(error.value, 'Request failed with status 500')
})