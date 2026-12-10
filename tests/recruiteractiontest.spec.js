const { test, expect } = require('@playwright/test');
const { waitForDebugger } = require('node:inspector');

test("Recruiter Action Check test", async ({ page }) => {

    await page.goto("https://www.naukri.com/nlogin/login");
    await page.locator("//input[@id='usernameField']").fill("tusharpotdar99@gmail.com");
    await page.locator("//input[@id='passwordField']").fill("TushN@1999");
    await page.locator("//button[normalize-space()='Login']").click();
    const userName = await page.locator("//div[@class='info__heading']").textContent();
    await expect(userName).toContain("Tushar Potdar");

    await page.waitForLoadState("load");
    await page.locator("//a[normalize-space()='View profile']").click();



    const sideMenuButton = await page.getByRole("button", { name: "Open profile menu" });

    await sideMenuButton.click()

    await expect(page.getByTitle("Tushar Potdar", { exact: true })).toBeVisible();

    await page.getByRole("link", { name: "View all Recruiter Actions" }).click();

    await expect(page.getByText("Profile performance", { exact: true })).toBeVisible()

})

