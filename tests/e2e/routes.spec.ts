import { expect, test } from "@playwright/test";

test("project routes render in Arabic and English with matching direction", async ({ page }) => {
  const routes = [
    ["", "Deco My Mizwad", "زيّن مذودي"],
    ["create", "Create a manger", "إنشاء مذود"],
    ["m/sample-slug", "Manger", "المذود"],
    ["owner", "Owner access", "دخول المالك"],
    ["privacy", "Privacy", "الخصوصية"],
  ] as const;

  for (const [path, english, arabic] of routes) {
    await page.goto(`/en${path ? `/${path}` : ""}`);
    await expect(page.locator("h1")).toHaveText(english);
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");

    await page.goto(`/ar${path ? `/${path}` : ""}`);
    await expect(page.locator("h1")).toHaveText(arabic);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  }

  await page.goto("/en/create");
  await page.getByRole("link", { name: "Language" }).click();
  await expect(page).toHaveURL(/\/ar\/create$/);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
});
