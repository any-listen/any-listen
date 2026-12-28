import AsyncFS from './AsyncFS'

export default class Store {
  private store: Record<string, unknown> = {}
  private readonly asyncFS: AsyncFS

  private writeFile() {
    this.asyncFS.writeFile(this.store)
  }

  private async readStore() {
    const data = await this.asyncFS.readFile()
    return data ? (JSON.parse(data.toString()) as Record<string, unknown>) : {}
  }
  private readonly clearInvalidConfig: boolean
  private readonly initPromise: Promise<void> | null = null

  private async init() {
    let store: Record<string, unknown>
    if (this.clearInvalidConfig) {
      try {
        store = await this.readStore()
      } catch {
        store = {}
      }
    } else store = await this.readStore()

    // 文件内容是字面 null 时 JSON.parse 得到 null，typeof 判不出来，放过去首次 get 就 TypeError
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    if (store == null || typeof store != 'object') {
      if (this.clearInvalidConfig) store = {}
      else throw new Error(`parse data error: ${String(store)}`)
    }
    this.store = store
  }
  constructor(filePath: string, clearInvalidConfig = false, batch = false) {
    this.asyncFS = new AsyncFS(filePath, { batch })
    this.clearInvalidConfig = clearInvalidConfig
    this.initPromise = this.init()
  }

  async waitInit() {
    await this.initPromise
  }

  async get<V>(key: string): Promise<V | null> {
    await this.initPromise
    return (this.store[key] as V) ?? null
  }

  async getAll<V extends object>() {
    await this.initPromise
    return this.store as V
  }

  async has(key: string): Promise<boolean> {
    await this.initPromise
    return key in this.store
  }

  async set<V = unknown>(key: string, value: V) {
    await this.initPromise
    this.store[key] = value
    this.writeFile()
  }

  async delete(key: string) {
    await this.initPromise
    // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
    delete this.store[key]
    this.writeFile()
  }

  async override(value: object) {
    await this.initPromise
    this.store = value as Record<string, unknown>
    this.writeFile()
  }
}
