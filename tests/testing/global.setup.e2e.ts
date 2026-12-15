import { TestingContainers } from './global.containers'

const testingContainers = new TestingContainers()

export async function setup(): Promise<void> {
  await testingContainers.startMongo()

  // Env прогона: выставляется до запуска воркеров, воркеры его наследуют
  process.env.MONGODB_URL = testingContainers.mongoURL
}

export async function teardown(): Promise<void> {
  await testingContainers.stopMongo()
}
