import { test as base, expect } from "@playwright/test";
import { UserController, UserResponse } from "../../controllers/UserController";
import { uniqueEmail, uniqueUser } from "../actions";

type MyFixtures = {
    user: UserResponse["user"];
    login: void;
};

const test = base.extend<MyFixtures>({
    user: async ({ request }, use) => {
        const username = uniqueUser();
        const userData = {
            username,
            email: uniqueEmail(username),
            password: "123456",
        };

        const response = await new UserController(request).createUser({
            user: userData,
        });
        expect(response.status()).toBe(201);

        const { user }: UserResponse = await response.json();
        expect(user.username).toBe(userData.username);
        expect(user.email).toBe(userData.email);
        expect(typeof user.token).toBe("string");
        expect(user.token).not.toBe("");

        await use(user);
    },

    login: async ({ context, baseURL, user }, use) => {
        await context.setStorageState(createLocalStorage(baseURL!, user.token));

        await use();
    },
});

function createLocalStorage(baseUrl: string, token: string) {
    return {
        cookies: [],
        origins: [
            {
                origin: new URL(baseUrl).origin,
                localStorage: [{ name: "qa-dojo.token", value: token }],
            },
        ],
    };
}

export { test, expect };
