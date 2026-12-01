import { Locator, Page } from "@playwright/test";
import { test, expect } from "../fixtures/base-fixture";

const imageUrl =
    "https://i.pinimg.com/474x/f5/a2/74/f5a274c61bdcca54f3c33ac0cd9eb48b.jpg";

test("User can change avatar in profile settings", async ({
    page,
    user,
    login,
}) => {
    const profileUrl = `/articles/profile/${user.username}`;
    const profileAvatar = page
        .getByTestId("profile-page")
        .locator("header img");
    const settingsAvatar = page
        .getByTestId("settings-avatar-preview")
        .locator("img");
    const imageInput = page.getByTestId("settings-image");

    await page.goto(profileUrl);
    await openSettings(page);
    await expect(page.getByTestId("settings-username")).toHaveValue(
        user.username,
    );
    await expect(page.getByTestId("settings-email")).toHaveValue(user.email);
    await expect(imageInput).not.toHaveValue(imageUrl);

    await imageInput.fill(imageUrl);
    await page.getByTestId("settings-submit").click();
    await page.waitForURL(profileUrl);
    await expectAvatar(profileAvatar, imageUrl);

    await page.reload();
    await expectAvatar(profileAvatar, imageUrl);

    await openSettings(page);
    await expect(imageInput).toHaveValue(imageUrl);
    await expectAvatar(settingsAvatar, imageUrl);
});

// BUG: /articles/settings can't be opened directly or reloaded
async function openSettings(page: Page) {
    await page.getByRole("link", { name: "Edit profile" }).click();
    await page.waitForURL("/articles/settings");
}

async function expectAvatar(avatar: Locator, url: string) {
    await expect(avatar).toBeVisible();
    await expect(avatar).toHaveAttribute("src", url);
    await expect
        .poll(
            () =>
                avatar.evaluate(
                    (img: HTMLImageElement) =>
                        img.complete && img.naturalWidth > 0,
                ),
            { message: "Avatar image should be loaded" },
        )
        .toBe(true);
}
