import { expect, test } from '@playwright/test'

type CreatedTask = {
  id: number
  title: string
  accessToken: string
}

const apiBaseUrl =
  process.env.PLAYWRIGHT_API_BASE_URL?.trim() || 'http://localhost:8080'
const tasksApiUrl = `${apiBaseUrl}/api/v1/tasks`
const authApiUrl = `${apiBaseUrl}/api/v1/auth`

test.describe('task manager browser flow', () => {
  let createdTasks: CreatedTask[] = []

  test.afterEach(async ({ request }) => {
    for (const task of createdTasks) {
      await request.delete(`${tasksApiUrl}/${task.id}`, {
        headers: task.accessToken
          ? { Authorization: `Bearer ${task.accessToken}` }
          : undefined,
      })
    }

    createdTasks = []
  })

  test('creates, filters, and searches tasks from the UI', async ({
    page,
    request,
  }) => {
    const suffix = Date.now()
    const createdTitle = `Playwright task ${suffix}`
    const dueDate = '2026-04-25'
    const email = `playwright-${suffix}@example.com`
    let accessToken = ''

    await page.goto('/')
    await page.getByRole('button', { name: 'Register' }).click()
    await page.getByLabel('Email').fill(email)
    await page.getByLabel('Password').fill('Password123!')
    await page.getByRole('button', { name: 'Create account' }).click()

    await expect(page.getByText(`Signed in as ${email}`)).toBeVisible()

    const loginResponse = await request.post(`${authApiUrl}/login`, {
      data: {
        email,
        password: 'Password123!',
      },
    })
    expect(loginResponse.ok()).toBeTruthy()
    const loginPayload = await loginResponse.json()
    accessToken = loginPayload.data.accessToken

    const createForm = page.locator('form').first()

    await createForm.getByLabel('Title').fill(createdTitle)
    await createForm.getByLabel('Description').fill(
      'Created through the browser smoke verification flow.',
    )
    await createForm.getByLabel('Due date').fill(dueDate)
    await createForm.getByRole('button', { name: 'Add task' }).click()

    await expect(
      page.locator('form').getByText('Task created successfully.'),
    ).toBeVisible()

    const createdResponse = await request.get(tasksApiUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    expect(createdResponse.ok()).toBeTruthy()
    const createdPayload = await createdResponse.json()
    const createdTask = createdPayload.data.items.find(
      (task: CreatedTask & { title: string }) => task.title === createdTitle,
    )
    expect(createdTask).toBeTruthy()
    createdTasks.push({
      id: createdTask.id,
      title: createdTask.title,
      accessToken,
    })

    await expect(page.getByRole('heading', { name: createdTitle })).toBeVisible()
    await page.getByRole('button', { name: /To do/ }).click()
    await expect(page.getByRole('heading', { name: createdTitle })).toBeVisible()

    await page.getByRole('textbox', { name: 'Search' }).fill(createdTitle)
    await expect(page.getByRole('heading', { name: createdTitle })).toBeVisible()

    await page.getByRole('button', { name: /All tasks/ }).click()
    await page.getByRole('textbox', { name: 'Search' }).fill('no match expected')
    await expect(page.getByRole('heading', { name: createdTitle })).toHaveCount(0)
    await page.getByRole('textbox', { name: 'Search' }).fill('')

  })
})
