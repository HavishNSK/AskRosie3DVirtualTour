import { expect, test } from "@playwright/test";

test("student journey: landing to look, artwork, gallery, Rosie, journey", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /look closer/i })).toBeVisible();

  await page.getByRole("button", { name: /begin looking|start/i }).click();
  await page.getByRole("radio", { name: /student/i }).click();
  await page.getByRole("button", { name: /enter the picture wall|go to the pictures/i }).click();

  await expect(page).toHaveURL(/\/look/);
  await expect(page.getByRole("heading", { name: /picture wall/i })).toBeVisible();

  const firstPicture = page.getByRole("link", { name: "Bentwood Sphere, Leon Niehues" });
  await expect(firstPicture).toBeInViewport();
  await firstPicture.getByRole("img").click();
  await expect(page).toHaveURL(/\/artwork\/bentwood-sphere/);
  await expect(page.getByRole("heading", { name: "Bentwood Sphere" })).toBeVisible();
  await expect(page.getByRole("heading", { name: /ask rosie/i })).toBeVisible();

  const sixthGrade = page.getByRole("button", { name: /6th grade|sexto/i }).first();
  if (await sixthGrade.isVisible()) {
    await sixthGrade.click();
    await expect(page.getByText(/white oak|roble|basket|cesta/i).first()).toBeVisible();
  }

  await page.getByRole("link", { name: /enter the gallery/i }).click();
  await expect(page).toHaveURL(/\/gallery/);
  await expect(page.getByText(/crystal bridges/i).first()).toBeVisible();

  await page.goto("/journey");
  await expect(page.getByRole("heading", { name: /crystal bridges journey/i })).toBeVisible();
});
