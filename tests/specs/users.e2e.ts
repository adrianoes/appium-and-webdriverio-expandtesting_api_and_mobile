import { execSync } from 'child_process';
import { faker } from '@faker-js/faker';
import MainPage from '../../pages/main.page';
import ResponsePage from '../../pages/response.page';
import {
    createFixtureKey,
    createUserViaApi,
    logInUserViaApi,
    deleteUserViaApi,
    deleteJsonFile,
    readFixtureData,
    updateFixtureData,
    saveFixtureData,
    API_MESSAGES,
    increasingRequestResponseTimeout,
    sendAndGetResponse,
    setupPostRequest,
    setupGetRequestWithToken,
    setupGetRequestWithInvalidToken,
    setupPatchRequestWithToken,
    setupPatchRequestWithInvalidToken,
    setupPostRequestWithToken,
    setupPostRequestWithInvalidToken,
    setupDeleteRequestWithToken,
    setupDeleteRequestWithInvalidToken,
} from '../support/commands';
import { generateUserData, generateUserProfileUpdateData, generatePassword } from '../../data/faker';
import { reportFailedTest } from '../support/jira-reporter';

const BASE_API = 'https://practice.expandtesting.com/notes/api';

describe('users test', () => {
    let fixtureKey: string;

    beforeEach(async () => {
        execSync('adb shell svc wifi disable');
        await driver.pause(5000);
    });

    it('TC100 - create user @users @positive', async () => {
        const startTime = Date.now();
        try {
            fixtureKey = createFixtureKey();
            const user = generateUserData();

            await increasingRequestResponseTimeout();

            const body = JSON.stringify({
                name: user.user_name,
                email: user.user_email,
                password: user.user_password,
            });
            await setupPostRequest(`${BASE_API}/users/register`, body);
            const responseJson = await sendAndGetResponse();

            expect(responseJson.success).toBe(true);
            expect(Number(responseJson.status)).toBe(201);
            expect(responseJson.message).toBe(API_MESSAGES.USER_ACCOUNT_CREATED_SUCCESSFULLY);
            expect((responseJson.data as Record<string, unknown>).email).toBe(user.user_email);
            expect((responseJson.data as Record<string, unknown>).name).toBe(user.user_name);

            const data = responseJson.data as Record<string, unknown>;
            saveFixtureData(fixtureKey, {
                user_email: user.user_email,
                user_id: data.id,
                user_name: user.user_name,
                user_password: user.user_password,
            });
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC100 - create user @users @positive', 'users.e2e.ts', duration, errMsg);
            throw error;
        }
    });

    it('TC101 - create user br (bad request) @users @negative', async () => {
        const startTime = Date.now();
        try {
            const user = generateUserData();

            await increasingRequestResponseTimeout();

            const body = JSON.stringify({
                name: user.user_name,
                email: '@' + user.user_email,
                password: user.user_password,
            });
            await setupPostRequest(`${BASE_API}/users/register`, body);
            const responseJson = await sendAndGetResponse();

            expect(responseJson.success).toBe(false);
            expect(Number(responseJson.status)).toBe(400);
            expect(responseJson.message).toBe(API_MESSAGES.VALID_EMAIL_REQUIRED);
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC101 - create user br @users @negative', 'users.e2e.ts', duration, errMsg);
            throw error;
        }
    });

    it('TC110 - login user @users @positive', async () => {
        const startTime = Date.now();
        try {
            fixtureKey = createFixtureKey();
            await createUserViaApi(fixtureKey);
            const data = readFixtureData(fixtureKey);

            await increasingRequestResponseTimeout();

            const body = JSON.stringify({
                email: data.user_email,
                password: data.user_password,
            });
            await setupPostRequest(`${BASE_API}/users/login`, body);
            const responseJson = await sendAndGetResponse();

            expect(responseJson.success).toBe(true);
            expect(Number(responseJson.status)).toBe(200);
            expect(responseJson.message).toBe(API_MESSAGES.LOGIN_SUCCESSFUL);

            const respData = responseJson.data as Record<string, unknown>;
            expect(respData.email).toBe(data.user_email);
            expect(respData.name).toBe(data.user_name);
            expect(respData.id).toBe(data.user_id);

            updateFixtureData(fixtureKey, { user_token: respData.token });
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC110 - login user @users @positive', 'users.e2e.ts', duration, errMsg);
            throw error;
        }
    });

    it('TC111 - login user br (bad request) @users @negative', async () => {
        const startTime = Date.now();
        try {
            const user = generateUserData();

            await increasingRequestResponseTimeout();

            const body = JSON.stringify({
                email: '@' + user.user_email,
                password: user.user_password,
            });
            await setupPostRequest(`${BASE_API}/users/login`, body);
            const responseJson = await sendAndGetResponse();

            expect(responseJson.success).toBe(false);
            expect(Number(responseJson.status)).toBe(400);
            expect(responseJson.message).toBe(API_MESSAGES.VALID_EMAIL_REQUIRED);
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC111 - login user br @users @negative', 'users.e2e.ts', duration, errMsg);
            throw error;
        }
    });

    it('TC112 - login user ur (unauthorized) @users @negative', async () => {
        const startTime = Date.now();
        try {
            fixtureKey = createFixtureKey();
            await createUserViaApi(fixtureKey);
            const data = readFixtureData(fixtureKey);

            await increasingRequestResponseTimeout();

            const body = JSON.stringify({
                email: data.user_email,
                password: '@' + data.user_password,
            });
            await setupPostRequest(`${BASE_API}/users/login`, body);
            const responseJson = await sendAndGetResponse();

            expect(responseJson.success).toBe(false);
            expect(Number(responseJson.status)).toBe(401);
            expect(responseJson.message).toBe(API_MESSAGES.INCORRECT_EMAIL_OR_PASSWORD);

            await logInUserViaApi(fixtureKey);
            await deleteUserViaApi(fixtureKey);
            deleteJsonFile(fixtureKey);
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC112 - login user ur @users @negative', 'users.e2e.ts', duration, errMsg);
            throw error;
        }
    });

    it('TC120 - get user @users @positive', async () => {
        const startTime = Date.now();
        try {
            fixtureKey = createFixtureKey();
            await createUserViaApi(fixtureKey);
            await logInUserViaApi(fixtureKey);
            const data = readFixtureData(fixtureKey);

            await increasingRequestResponseTimeout();

            await setupGetRequestWithToken(`${BASE_API}/users/profile`, fixtureKey);
            const responseJson = await sendAndGetResponse();

            expect(responseJson.success).toBe(true);
            expect(Number(responseJson.status)).toBe(200);
            expect(responseJson.message).toBe(API_MESSAGES.PROFILE_SUCCESSFUL);

            const respData = responseJson.data as Record<string, unknown>;
            expect(respData.email).toBe(data.user_email);
            expect(respData.name).toBe(data.user_name);
            expect(respData.id).toBe(data.user_id);

            await deleteUserViaApi(fixtureKey);
            deleteJsonFile(fixtureKey);
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC120 - get user @users @positive', 'users.e2e.ts', duration, errMsg);
            throw error;
        }
    });

    it('TC121 - get user ur (unauthorized) @users @negative', async () => {
        const startTime = Date.now();
        try {
            fixtureKey = createFixtureKey();
            await createUserViaApi(fixtureKey);
            await logInUserViaApi(fixtureKey);

            await increasingRequestResponseTimeout();

            await setupGetRequestWithInvalidToken(`${BASE_API}/users/profile`, fixtureKey);
            const responseJson = await sendAndGetResponse();

            expect(responseJson.success).toBe(false);
            expect(Number(responseJson.status)).toBe(401);
            expect(responseJson.message).toBe(API_MESSAGES.ACCESS_TOKEN_INVALID);

            await deleteUserViaApi(fixtureKey);
            deleteJsonFile(fixtureKey);
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC121 - get user ur @users @negative', 'users.e2e.ts', duration, errMsg);
            throw error;
        }
    });

    it('TC130 - update user @users @positive', async () => {
        const startTime = Date.now();
        try {
            fixtureKey = createFixtureKey();
            await createUserViaApi(fixtureKey);
            await logInUserViaApi(fixtureKey);

            const profileUpdate = generateUserProfileUpdateData();

            await increasingRequestResponseTimeout();

            const body = JSON.stringify({
                name: profileUpdate.name,
                phone: profileUpdate.phone,
                company: profileUpdate.company,
            });
            await setupPatchRequestWithToken(`${BASE_API}/users/profile`, body, fixtureKey);
            const responseJson = await sendAndGetResponse();

            expect(responseJson.success).toBe(true);
            expect(Number(responseJson.status)).toBe(200);
            expect(responseJson.message).toBe(API_MESSAGES.PROFILE_UPDATED_SUCCESSFUL);

            await deleteUserViaApi(fixtureKey);
            deleteJsonFile(fixtureKey);
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC130 - update user @users @positive', 'users.e2e.ts', duration, errMsg);
            throw error;
        }
    });

    it('TC131 - update user br (bad request) @users @negative', async () => {
        const startTime = Date.now();
        try {
            fixtureKey = createFixtureKey();
            await createUserViaApi(fixtureKey);
            await logInUserViaApi(fixtureKey);

            await increasingRequestResponseTimeout();

            const body = JSON.stringify({ name: 'a@#' });
            await setupPatchRequestWithToken(`${BASE_API}/users/profile`, body, fixtureKey);
            const responseJson = await sendAndGetResponse();

            expect(responseJson.success).toBe(false);
            expect(Number(responseJson.status)).toBe(400);
            expect(responseJson.message).toBe(API_MESSAGES.USER_NAME_BETWEEN_4_30);

            await deleteUserViaApi(fixtureKey);
            deleteJsonFile(fixtureKey);
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC131 - update user br @users @negative', 'users.e2e.ts', duration, errMsg);
            throw error;
        }
    });

    it('TC132 - update user ur (unauthorized) @users @negative', async () => {
        const startTime = Date.now();
        try {
            fixtureKey = createFixtureKey();
            await createUserViaApi(fixtureKey);
            await logInUserViaApi(fixtureKey);

            const profileUpdate = generateUserProfileUpdateData();

            await increasingRequestResponseTimeout();

            const body = JSON.stringify({
                name: profileUpdate.name,
                phone: profileUpdate.phone,
                company: profileUpdate.company,
            });
            await setupPatchRequestWithInvalidToken(`${BASE_API}/users/profile`, body, fixtureKey);
            const responseJson = await sendAndGetResponse();

            expect(responseJson.success).toBe(false);
            expect(Number(responseJson.status)).toBe(401);
            expect(responseJson.message).toBe(API_MESSAGES.ACCESS_TOKEN_INVALID);

            await deleteUserViaApi(fixtureKey);
            deleteJsonFile(fixtureKey);
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC132 - update user ur @users @negative', 'users.e2e.ts', duration, errMsg);
            throw error;
        }
    });

    it('TC140 - update user password @users @positive', async () => {
        const startTime = Date.now();
        try {
            fixtureKey = createFixtureKey();
            await createUserViaApi(fixtureKey);
            await logInUserViaApi(fixtureKey);
            const data = readFixtureData(fixtureKey);
            const newPassword = generatePassword();

            await increasingRequestResponseTimeout();

            const body = JSON.stringify({
                currentPassword: data.user_password,
                newPassword: newPassword,
            });
            await setupPostRequestWithToken(`${BASE_API}/users/change-password`, body, fixtureKey);
            const responseJson = await sendAndGetResponse();

            expect(responseJson.success).toBe(true);
            expect(Number(responseJson.status)).toBe(200);
            expect(responseJson.message).toBe(API_MESSAGES.THE_PASSWORD_WAS_SUCCESSFULLY_UPDATED);

            updateFixtureData(fixtureKey, { user_password: newPassword });
            await deleteUserViaApi(fixtureKey);
            deleteJsonFile(fixtureKey);
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC140 - update user password @users @positive', 'users.e2e.ts', duration, errMsg);
            throw error;
        }
    });

    it('TC141 - update user password br (bad request) @users @negative', async () => {
        const startTime = Date.now();
        try {
            fixtureKey = createFixtureKey();
            await createUserViaApi(fixtureKey);
            await logInUserViaApi(fixtureKey);
            const data = readFixtureData(fixtureKey);

            await increasingRequestResponseTimeout();

            const body = JSON.stringify({
                currentPassword: data.user_password,
                newPassword: '123',
            });
            await setupPostRequestWithToken(`${BASE_API}/users/change-password`, body, fixtureKey);
            const responseJson = await sendAndGetResponse();

            expect(responseJson.success).toBe(false);
            expect(Number(responseJson.status)).toBe(400);
            expect(responseJson.message).toBe(API_MESSAGES.NEW_PASSWORD_BETWEEN_6_30);

            await deleteUserViaApi(fixtureKey);
            deleteJsonFile(fixtureKey);
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC141 - update user password br @users @negative', 'users.e2e.ts', duration, errMsg);
            throw error;
        }
    });

    it('TC142 - update user password ur (unauthorized) @users @negative', async () => {
        const startTime = Date.now();
        try {
            fixtureKey = createFixtureKey();
            await createUserViaApi(fixtureKey);
            await logInUserViaApi(fixtureKey);
            const data = readFixtureData(fixtureKey);
            const newPassword = generatePassword();

            await increasingRequestResponseTimeout();

            const body = JSON.stringify({
                currentPassword: data.user_password,
                newPassword: newPassword,
            });
            await setupPostRequestWithInvalidToken(`${BASE_API}/users/change-password`, body, fixtureKey);
            const responseJson = await sendAndGetResponse();

            expect(responseJson.success).toBe(false);
            expect(Number(responseJson.status)).toBe(401);
            expect(responseJson.message).toBe(API_MESSAGES.ACCESS_TOKEN_INVALID);

            await deleteUserViaApi(fixtureKey);
            deleteJsonFile(fixtureKey);
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC142 - update user password ur @users @negative', 'users.e2e.ts', duration, errMsg);
            throw error;
        }
    });

    it('TC150 - logout user @users @positive', async () => {
        const startTime = Date.now();
        try {
            fixtureKey = createFixtureKey();
            await createUserViaApi(fixtureKey);
            await logInUserViaApi(fixtureKey);

            await increasingRequestResponseTimeout();

            await setupDeleteRequestWithToken(`${BASE_API}/users/logout`, fixtureKey);
            const responseJson = await sendAndGetResponse();

            expect(responseJson.success).toBe(true);
            expect(Number(responseJson.status)).toBe(200);
            expect(responseJson.message).toBe(API_MESSAGES.USER_HAS_BEEN_SUCCESSFULLY_LOGGED_OUT);

            await logInUserViaApi(fixtureKey);
            await deleteUserViaApi(fixtureKey);
            deleteJsonFile(fixtureKey);
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC150 - logout user @users @positive', 'users.e2e.ts', duration, errMsg);
            throw error;
        }
    });

    it('TC151 - logout user ur (unauthorized) @users @negative', async () => {
        const startTime = Date.now();
        try {
            fixtureKey = createFixtureKey();
            await createUserViaApi(fixtureKey);
            await logInUserViaApi(fixtureKey);

            await increasingRequestResponseTimeout();

            await setupDeleteRequestWithInvalidToken(`${BASE_API}/users/logout`, fixtureKey);
            const responseJson = await sendAndGetResponse();

            expect(responseJson.success).toBe(false);
            expect(Number(responseJson.status)).toBe(401);
            expect(responseJson.message).toBe(API_MESSAGES.ACCESS_TOKEN_INVALID);

            await deleteUserViaApi(fixtureKey);
            deleteJsonFile(fixtureKey);
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC151 - logout user ur @users @negative', 'users.e2e.ts', duration, errMsg);
            throw error;
        }
    });

    it('TC160 - delete user @users @positive', async () => {
        const startTime = Date.now();
        try {
            fixtureKey = createFixtureKey();
            await createUserViaApi(fixtureKey);
            await logInUserViaApi(fixtureKey);

            await increasingRequestResponseTimeout();

            await setupDeleteRequestWithToken(`${BASE_API}/users/delete-account`, fixtureKey);
            const responseJson = await sendAndGetResponse();

            expect(responseJson.success).toBe(true);
            expect(Number(responseJson.status)).toBe(200);
            expect(responseJson.message).toBe(API_MESSAGES.ACCOUNT_DELETED_SUCCESSFULLY);

            deleteJsonFile(fixtureKey);
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC160 - delete user @users @positive', 'users.e2e.ts', duration, errMsg);
            throw error;
        }
    });

    it('TC161 - delete user ur (unauthorized) @users @negative', async () => {
        const startTime = Date.now();
        try {
            fixtureKey = createFixtureKey();
            await createUserViaApi(fixtureKey);
            await logInUserViaApi(fixtureKey);

            await increasingRequestResponseTimeout();

            await setupDeleteRequestWithInvalidToken(`${BASE_API}/users/delete-account`, fixtureKey);
            const responseJson = await sendAndGetResponse();

            expect(responseJson.success).toBe(false);
            expect(Number(responseJson.status)).toBe(401);
            expect(responseJson.message).toBe(API_MESSAGES.ACCESS_TOKEN_INVALID);

            await deleteUserViaApi(fixtureKey);
            deleteJsonFile(fixtureKey);
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC161 - delete user ur @users @negative', 'users.e2e.ts', duration, errMsg);
            throw error;
        }
    });
});
