import { test, expect } from "@playwright/test";
import { waitForDebugger } from "node:inspector";


test("Resume Headline Test", async ({ page }) => {

    await page.goto("https://www.naukri.com/nlogin/login");

    await page.locator("//input[@id='usernameField']").fill("tusharpotdar99@gmail.com");

    await page.locator("//input[@id='passwordField']").fill("TushN@1999");

    await page.locator("//button[normalize-space()='Login']").click();

    await page.waitForLoadState("load");


    await page.locator("//a[normalize-space()='View profile']").click();

    await page.locator(".widgetHead")
        .filter({ hasText: "Resume headline" })
        .locator(".edit.icon")
        .click();

    const resumeHeadline = await page.locator("//textarea[@id='resumeHeadlineTxt']");
    const headline = resumeHeadline.inputValue();

    await expect(resumeHeadline).toBeVisible();

    await page.locator("//button[normalize-space()='Save']").click();

    const closeButton = page.locator(
        ".profileUpdatedProLayer .crossLayer .icon"
    );

    try {
        await closeButton.waitFor({ state: "visible", timeout: 3000 });
        await closeButton.click();
    } catch {
        console.log("Profile updated popup did not appear.");
    }

    console.log(headline);


})


