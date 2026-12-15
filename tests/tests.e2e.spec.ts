import { faker } from '@faker-js/faker'
import { ObjectId } from 'mongodb'
import { describe, expect } from 'vitest'
import { test, TTestingDocument } from './testing'

describe('Mongodb > E2E', () => {
  test('Check connection', async({ mongo }) => {
    const isHealth = await mongo.service.ping()
    expect(isHealth).toBe(true)
  })

  test('Check write/read operations', async({ mongo }) => {
    const document: TTestingDocument = {
      _id: new ObjectId(),
      name: faker.person.firstName(),
      updated_at: new Date(),
    }

    const result = await mongo.service.write(document)
    const reply = await mongo.service.read(document._id)

    expect(reply).toBeDefined()
    expect(reply?.name).toBe(document.name)
    expect(result.acknowledged).toBeTruthy()
  })
})
