import { APIRequestContext, APIResponse } from "@playwright/test";

export interface CreateUserRequest {
    user: {
        username: string;
        email: string;
        password: string;
    };
}

export interface UserResponse {
    user: {
        email: string;
        username: string;
        bio: string;
        image: string;
        token: string;
    };
}

export class UserController {
    private request: APIRequestContext;

    constructor(request: APIRequestContext) {
        this.request = request;
    }

    async createUser(body: CreateUserRequest): Promise<APIResponse> {
        return this.request.post("/api/users", { data: body });
    }
}
