import { expect, test } from '@playwright/test'

type CreatedTask = {
  id: number
  title: string
}

const apiBaseUrl =
  process.env.PLAYWRIGHT_API_BASE_URL?.trim() || 'http://localhost:8080'
const tasksApiUrl = `${apiBaseUrl}/api/v1/tasks`

test.describe('task manager browser flow', () => {
  let createdTasks: CreatedTask[] = []

  test.afterEach(async ({ request }) => {
    for (const task of createdTasks) {
      await request.delete(`${tasksApiUrl}/${task.id}`)
    }

    createdTasks = []
  })

  test('creates, filters, updates, and deletes a task from the UI', async ({
    page,
    request,
  }) => {
    const suffix = Date.now()
    const createdTitle = `Playwright task ${suffix}`
    const editedTitle = `Playwright task updated ${suffix}`
    const dueDate = '2026-04-25'
    const email = `playwright-${suffix}@example.com`

    await page.goto('/')
    await page.getByRole('button', { name: 'Register' }).click()
    await page.getByLabel('Email').fill(email)
    await page.getByLabel('Password').fill('Password123!')
    await page.getByRole('button', { name: 'Create account' }).click()

    await expect(page.getByText(`Signed in as ${email}`)).toBeVisible()

    await page.getByLabel('Title').fill(createdTitle)
    await page.getByLabel('Description').fill(
      'Created through the browser smoke verification flow.',
    )
    await page.getByLabel('Due date').fill(dueDate)
    await page.getByRole('button', { name: 'Add task' }).click()

    await expect(
      page.locator('form').getByText('Task created successfully.'),
    ).toBeVisible()

    const createdResponse = await request.get(tasksApiUrl)
    expect(createdResponse.ok()).toBeTruthy()
    const createdPayload = await createdResponse.json()
    const createdTask = createdPayload.data.find(
      (task: CreatedTask & { title: string }) => task.title === createdTitle,
    )
    expect(createdTask).toBeTruthy()
    createdTasks.push({ id: createdTask.id, title: createdTask.title })

    const createdCard = page.locator('[data-testid="task-card"]').filter({
      has: page.getByRole('heading', { name: createdTitle }),
    })

    await expect(createdCard).toBeVisible()
    await createdCard.getByRole('button', { name: 'Edit' }).click()

    const editDialog = page.getByRole('dialog')

    await editDialog.getByLabel('Title').fill(editedTitle)
    await editDialog
      .getByLabel('Description')
      .fill('Updated through the browser smoke verification flow.')
    await editDialog.locator('select').selectOption('done')
    await editDialog.getByRole('button', { name: 'Save changes' }).click()

    await expect(page.getByText('Task updated successfully.').first()).toBeVisible()
    await expect(page.getByRole('heading', { name: editedTitle })).toBeVisible()
    createdTasks = [{ id: createdTask.id, title: editedTitle }]

    await page.getByRole('button', { name: /Done/ }).click()
    const editedCard = page.locator('[data-testid="task-card"]').filter({
      has: page.getByRole('heading', { name: editedTitle }),
    })

    await expect(editedCard).toBeVisible()

    await page.getByRole('button', { name: /To do/ }).click()
    await expect(editedCard).toHaveCount(0)

    await page.getByRole('button', { name: /All tasks/ }).click()
    await expect(editedCard).toBeVisible()

    await editedCard.getByRole('button', { name: 'Delete' }).click()
    await page.getByRole('button', { name: 'Delete task' }).click()

    await expect(page.getByText('Task deleted successfully.').first()).toBeVisible()
    await expect(page.getByRole('heading', { name: editedTitle })).not.toBeVisible()

    const deletedResponse = await request.get(`${tasksApiUrl}/${createdTask.id}`)
    expect(deletedResponse.status()).toBe(404)
    createdTasks = []
  })
})
