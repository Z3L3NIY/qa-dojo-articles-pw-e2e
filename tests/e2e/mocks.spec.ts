import { test, expect } from "../fixtures/base-fixture";
import { createArticle } from "../actions";

test("Change article data before sending it to a server", async ({
    page,
    login,
}) => {
    const formArticleTitle = "Form article title";
    const mockArticleTitle = "Mock article title";
    const postData = {
        article: {
            title: mockArticleTitle,
            description: "test",
            body: "test",
            tagList: [],
            category: "general",
            visibility: "public",
            allowComments: true,
            cover: "",
        },
    };

    await page.route(
        (url) => url.pathname === "/api/articles",
        async (route, request) => {
            if (request.method() === "POST") {
                await route.continue({ postData });
            } else {
                await route.continue();
            }
        },
    );

    await page.goto("/articles/editor");
    await createArticle(
        page,
        formArticleTitle,
        "Description",
        "Body",
        ["tag1", "tag2"],
        2,
        1,
        true,
    );
    await page.waitForURL("/articles/article/*");
    await expect(page.getByTestId("article-title")).toHaveText(
        mockArticleTitle,
    );
});

test("Prepared list of articles received", async ({ page, login }) => {
    const mockArticleTitle = "Prepared mock title";
    const mockArticle = {
        slug: "prepared-mock-title",
        title: mockArticleTitle,
        description: "description",
        body: "just testing",
        tagList: ["playwright", "mocks"],
        category: "general",
        visibility: "public",
        allowComments: true,
        cover: "",
        createdAt: "2026-01-15T12:00:00.000Z",
        updatedAt: "2026-01-15T12:00:00.000Z",
        favorited: false,
        favoritesCount: 7,
        author: {
            username: "olena",
            bio: "",
            image: "/avatar-placeholder.svg",
            following: false,
        },
    };

    await page.route(
        (url) => url.pathname === "/api/articles",
        async (route, request) => {
            if (request.method() === "GET") {
                await route.fulfill({
                    json: { articles: [mockArticle], articlesCount: 1 },
                });
            } else {
                await route.continue();
            }
        },
    );

    await page.goto("/articles");
    await expect(page.getByTestId("preview-title")).toHaveCount(1);
    await expect(page.getByTestId("preview-title")).toHaveText(
        mockArticleTitle,
    );
});
