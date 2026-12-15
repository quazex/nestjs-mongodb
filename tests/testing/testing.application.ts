import { Test, TestingModule } from '@nestjs/testing'
import { MongoModule } from '../../source/mongo.module'
import { COLLECTION_NAME, TestingMongoService } from './testing.service'

/**
 * Тестовое приложение с модулем MongoDB: подключается к контейнеру из global setup
 */
export class TestingMongoApplication {
  #instance: TestingModule

  public async init(): Promise<void> {
    const tModule = Test.createTestingModule({
      imports: [
        MongoModule.forRoot({
          url: process.env.MONGODB_URL as string,
          directConnection: true,
        }),
        MongoModule.forCollection(COLLECTION_NAME),
      ],
      providers: [
        TestingMongoService,
      ],
    })

    this.#instance = await tModule.compile()
    this.#instance.enableShutdownHooks()

    await this.#instance.init()
  }

  public get instance(): TestingModule {
    return this.#instance
  }

  public get service(): TestingMongoService {
    return this.#instance.get(TestingMongoService)
  }

  public async close(): Promise<void> {
    await this.#instance.close()
  }
}
