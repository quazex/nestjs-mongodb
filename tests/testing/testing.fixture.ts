import { test as base } from 'vitest'
import { TestingMongoApplication } from './testing.application'
import type { TTestingFixtures } from './tests.types'

export const test = base.extend<{ $worker: TTestingFixtures }>({
  mongo: [
    async ({}, use) => {
      const application = new TestingMongoApplication()
      await application.init()
      await use(application)
      await application.close()
    },
    {
      scope: 'worker',
    },
  ],
})
