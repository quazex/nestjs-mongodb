import { Faker, faker } from '@faker-js/faker'
import { Injectable, Module, ValueProvider } from '@nestjs/common'
import { Test } from '@nestjs/testing'
import { afterEach, beforeEach, describe, expect, test, vi, type Mock } from 'vitest'
import { MongoProviders, MongoTokens } from '../source'
import { MongoOptionsFactory } from '../source/mongo.interfaces'
import { MongoModule } from '../source/mongo.module'
import { MongoOptions } from '../source/mongo.types'
import type { MongoClient } from 'mongodb'

describe('Mongo > Unit', () => {
  // Клиент подменяется шпионом, а не vi.mock('mongodb'): при isolate: false мок модуля протёк бы в другие файлы
  beforeEach(() => {
    vi.spyOn(MongoProviders, 'getClient').mockReturnValue({
      provide: MongoTokens.getClient(),
      useFactory: () => ({
        connect: vi.fn(),
        close: vi.fn(),
        db: vi.fn().mockReturnValue({
          collection: vi.fn(),
        }),
      }) as unknown as MongoClient,
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  test('forRoot()', async() => {
    const tBuilder = Test.createTestingModule({
      imports: [
        MongoModule.forRoot({
          url: faker.internet.url(),
        }),
      ],
    })
    const tFixture = await tBuilder.compile()

    const oModule = tFixture.get(MongoModule)
    expect(oModule).toBeDefined()

    await tFixture.close()
  })

  test('forRootAsync with useFactory()', async() => {
    const configToken = faker.word.adjective()
    const provider: ValueProvider<Faker> = {
      provide: configToken,
      useValue: faker,
    }

    @Module({
      providers: [provider],
      exports: [provider],
    })
    class ConfigModule {}

    const tBuilder = Test.createTestingModule({
      imports: [
        MongoModule.forRootAsync({
          imports: [ConfigModule],
          useFactory: (f: Faker) => ({
            url: f.internet.url(),
          }),
          inject: [configToken],
        }),
      ],
    })
    const tFixture = await tBuilder.compile()

    const oModule = tFixture.get(MongoModule)
    expect(oModule).toBeInstanceOf(MongoModule)

    await tFixture.close()
  })

  test('forRootAsync with useExisting()', async() => {
    @Injectable()
    class MongoConfig implements MongoOptionsFactory {
      public createMongoOptions(): MongoOptions {
        return {
          url: faker.internet.url(),
        }
      }
    }

    @Module({
      providers: [MongoConfig],
      exports: [MongoConfig],
    })
    class ConfigModule {}

    const tBuilder = Test.createTestingModule({
      imports: [
        MongoModule.forRootAsync({
          imports: [ConfigModule],
          useExisting: MongoConfig,
        }),
      ],
    })
    const tFixture = await tBuilder.compile()

    const oModule = tFixture.get(MongoModule)
    expect(oModule).toBeInstanceOf(MongoModule)

    await tFixture.close()
  })

  test('Closes client after HTTP server on shutdown', async() => {
    const tBuilder = Test.createTestingModule({
      imports: [
        MongoModule.forRoot({
          url: faker.internet.url(),
        }),
      ],
    })
    const tFixture = await tBuilder.compile()

    // В dispose() Nest останавливает HTTP сервер и микросервисы
    const dispose = vi.spyOn(tFixture as unknown as { dispose: () => Promise<void> }, 'dispose')
    const client = tFixture.get<{ close: Mock }>(MongoTokens.getClient())

    await tFixture.close()

    expect(client.close).toHaveBeenCalledOnce()
    expect(client.close).toHaveBeenCalledAfter(dispose)
  })
})
