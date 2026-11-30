import { expect, test } from '@playwright/test'

test('an open form keeps what was typed when another Edit or Add is tapped', async ({ page }) => {
  await page.goto('/goa/trip/')
  await page.getByRole('button', { name: 'Add stay' }).click()
  await page.getByLabel('Name', { exact: true }).first().fill('Sea Breeze')
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Sea Breeze' })).toBeVisible()

  await page.getByRole('button', { name: 'Add flight' }).click()
  const number = page.getByLabel('Flight number')
  await number.fill('6E 123')

  const addStay = page.getByRole('button', { name: 'Add stay' })
  const editStay = page.getByRole('button', { name: 'Edit', exact: true })
  for (const held of [addStay, editStay]) {
    await held.evaluate(el => el.scrollIntoView({ block: 'center' })) // clear of the tab bar
    const box = (await held.boundingBox())!
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  }
  await expect(number).toHaveValue('6E 123')
  await expect(addStay).toBeDisabled()
  await expect(editStay).toBeDisabled()

  await page.getByRole('button', { name: 'Cancel' }).click()
  await expect(addStay).toBeEnabled()
  await expect(editStay).toBeEnabled()
})
