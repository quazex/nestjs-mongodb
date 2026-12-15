import type { TestingMongoApplication } from './testing.application'
import type { Document, WithId } from 'mongodb'

export type TTestingDocument = WithId<Document>

/**
 * Фикстуры на весь прогон: создаются по первому запросу на воркер и закрываются после всех файлов
 */
export interface TTestingFixtures {
  mongo: TestingMongoApplication
}
