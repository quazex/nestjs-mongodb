import { MongoDBContainer, StartedMongoDBContainer } from '@testcontainers/mongodb'

export class TestingContainers {
  #setupLogger = console

  #mongoContainer: MongoDBContainer
  #mongoStarted: StartedMongoDBContainer

  constructor() {
    // Порт хоста выбирает testcontainers, адрес подключения — из getConnectionString()
    this.#mongoContainer = new MongoDBContainer('mongo:8.2.6')
      .withReuse()
  }

  public async startMongo(): Promise<void> {
    this.#setupLogger.info('🚀 Starting MongoDB test container...')
    this.#mongoStarted = await this.#mongoContainer.start()
    this.#setupLogger.info('✅ MongoDB container started')
  }

  public get mongoURL(): string {
    return this.#mongoStarted.getConnectionString()
  }

  public async stopMongo(): Promise<void> {
    await this.#mongoStarted?.stop()
    this.#setupLogger.info('✅ MongoDB container stopped successfully')
  }
}
