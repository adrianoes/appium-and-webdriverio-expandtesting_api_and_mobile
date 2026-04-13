import * as fs from 'fs';
import * as path from 'path';
import supertest from 'supertest';
import { faker } from '@faker-js/faker';
import { generateUserData, generateNoteData } from '../../data/faker';
import MainPage from '../../pages/main.page';
import DrawerPage from '../../pages/drawer.page';
import SettingsPage from '../../pages/settings.page';
import ResponsePage from '../../pages/response.page';

const FIXTURE_DIR = 'tests/fixtures';
const BASE_URL = 'https://practice.expandtesting.com/notes/api';

// ─── API Messages ────────────────────────────────────────────────────────────

export const API_MESSAGES = {
    NOTES_API_RUNNING: 'Notes API is Running',
    USER_ACCOUNT_CREATED_SUCCESSFULLY: 'User account created successfully',
    LOGIN_SUCCESSFUL: 'Login successful',
    PROFILE_SUCCESSFUL: 'Profile successful',
    PROFILE_UPDATED_SUCCESSFUL: 'Profile updated successful',
    THE_PASSWORD_WAS_SUCCESSFULLY_UPDATED: 'The password was successfully updated',
    USER_HAS_BEEN_SUCCESSFULLY_LOGGED_OUT: 'User has been successfully logged out',
    ACCOUNT_DELETED_SUCCESSFULLY: 'Account successfully deleted',
    NOTE_SUCCESSFULLY_CREATED: 'Note successfully created',
    NOTE_SUCCESSFULLY_RETRIEVED: 'Note successfully retrieved',
    NOTES_SUCCESSFULLY_RETRIEVED: 'Notes successfully retrieved',
    NOTE_SUCCESSFULLY_UPDATED: 'Note successfully Updated',
    NOTE_SUCCESSFULLY_DELETED: 'Note successfully deleted',
    INCORRECT_EMAIL_OR_PASSWORD: 'Incorrect email address or password',
    ACCESS_TOKEN_INVALID: 'Access token is not valid or has expired, you will need to login',
    CATEGORY_INVALID: 'Category must be one of the categories: Home, Work, Personal',
    NOTE_COMPLETED_MUST_BE_BOOLEAN: 'Note completed status must be boolean',
    NOTE_ID_MUST_BE_VALID: 'Note ID must be a valid ID',
    VALID_EMAIL_REQUIRED: 'A valid email address is required',
    USER_NAME_BETWEEN_4_30: 'User name must be between 4 and 30 characters',
    NEW_PASSWORD_BETWEEN_6_30: 'New password must be between 6 and 30 characters',
} as const;

// ─── Fixture Helpers ─────────────────────────────────────────────────────────

function fixturePath(key: string): string {
    return path.resolve(`${FIXTURE_DIR}/testdata-${key}.json`);
}

export function createFixtureKey(): string {
    return faker.finance.creditCardNumber();
}

export function saveFixtureData(key: string, data: Record<string, unknown>): void {
    fs.mkdirSync(FIXTURE_DIR, { recursive: true });
    fs.writeFileSync(fixturePath(key), JSON.stringify(data, null, 2));
}

export function readFixtureData(key: string): Record<string, unknown> {
    return JSON.parse(fs.readFileSync(fixturePath(key), 'utf-8'));
}

export function updateFixtureData(key: string, data: Record<string, unknown>): void {
    const existing = readFixtureData(key);
    saveFixtureData(key, { ...existing, ...data });
}

export function deleteJsonFile(key: string): void {
    try {
        fs.unlinkSync(fixturePath(key));
    } catch (err: unknown) {
        const code = (err as NodeJS.ErrnoException).code;
        if (code !== 'ENOENT') throw err;
    }
}

// ─── API Commands ────────────────────────────────────────────────────────────

export async function createUserViaApi(fixtureKey: string): Promise<void> {
    const user = generateUserData();

    const response = await supertest(BASE_URL)
        .post('/users/register')
        .send({ name: user.user_name, email: user.user_email, password: user.user_password });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(API_MESSAGES.USER_ACCOUNT_CREATED_SUCCESSFULLY);

    saveFixtureData(fixtureKey, {
        user_email: user.user_email,
        user_id: response.body.data.id,
        user_name: user.user_name,
        user_password: user.user_password,
    });
}

export async function logInUserViaApi(fixtureKey: string): Promise<void> {
    const data = readFixtureData(fixtureKey);

    const response = await supertest(BASE_URL)
        .post('/users/login')
        .send({ email: data.user_email, password: data.user_password });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(API_MESSAGES.LOGIN_SUCCESSFUL);

    updateFixtureData(fixtureKey, { user_token: response.body.data.token });
}

export async function deleteUserViaApi(fixtureKey: string): Promise<void> {
    const data = readFixtureData(fixtureKey);

    const response = await supertest(BASE_URL)
        .delete('/users/delete-account')
        .set('X-Auth-Token', data.user_token as string);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(API_MESSAGES.ACCOUNT_DELETED_SUCCESSFULLY);
}

export async function createNoteViaApi(fixtureKey: string): Promise<void> {
    const data = readFixtureData(fixtureKey);
    const note = generateNoteData();

    const response = await supertest(BASE_URL)
        .post('/notes')
        .set('X-Auth-Token', data.user_token as string)
        .type('form')
        .send({ title: note.note_title, description: note.note_description, category: note.note_category });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe(API_MESSAGES.NOTE_SUCCESSFULLY_CREATED);

    updateFixtureData(fixtureKey, {
        note_id: response.body.data.id,
        note_title: response.body.data.title,
        note_description: response.body.data.description,
        note_completed: response.body.data.completed,
        note_category: response.body.data.category,
        note_created_at: response.body.data.created_at,
        note_updated_at: response.body.data.updated_at,
    });
}

export async function create2ndNoteViaApi(fixtureKey: string): Promise<void> {
    const data = readFixtureData(fixtureKey);
    const note = generateNoteData();

    const response = await supertest(BASE_URL)
        .post('/notes')
        .set('X-Auth-Token', data.user_token as string)
        .type('form')
        .send({ title: note.note_title, description: note.note_description, category: note.note_category });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe(API_MESSAGES.NOTE_SUCCESSFULLY_CREATED);

    updateFixtureData(fixtureKey, {
        note_id_2: response.body.data.id,
        note_title_2: response.body.data.title,
        note_description_2: response.body.data.description,
        note_completed_2: response.body.data.completed,
        note_category_2: response.body.data.category,
        note_created_at_2: response.body.data.created_at,
        note_updated_at_2: response.body.data.updated_at,
    });
}

// ─── Mobile Commands ─────────────────────────────────────────────────────────

export async function increasingRequestResponseTimeout(): Promise<void> {
    await MainPage.openDrawer();
    await DrawerPage.navigateToSettings();
    await SettingsPage.setTimeouts('120', '120', '120');
    await SettingsPage.goBack();
    await DrawerPage.navigateToNewRequest();
}

export async function setupRequestWithAcceptHeader(url: string): Promise<void> {
    await MainPage.setUrl(url);
    await MainPage.addAcceptHeader();
}

export async function setupPostRequest(url: string, body: string): Promise<void> {
    await MainPage.selectHttpMethod('POST');
    await MainPage.setUrl(url);
    await MainPage.addAcceptHeader();
    await MainPage.addContentTypeHeader();
    await MainPage.setJsonBody(body);
}

export async function setupPutRequest(url: string, body: string): Promise<void> {
    await MainPage.selectHttpMethod('PUT');
    await MainPage.setUrl(url);
    await MainPage.addAcceptHeader();
    await MainPage.addContentTypeHeader();
    await MainPage.setJsonBody(body);
}

export async function setupPatchRequest(url: string, body: string): Promise<void> {
    await MainPage.selectHttpMethod('PATCH');
    await MainPage.setUrl(url);
    await MainPage.addAcceptHeader();
    await MainPage.addContentTypeHeader();
    await MainPage.setJsonBody(body);
}

export async function setupDeleteRequest(url: string): Promise<void> {
    await MainPage.selectHttpMethod('DELETE');
    await MainPage.setUrl(url);
    await MainPage.addAcceptHeader();
}

export async function setupGetRequestWithToken(url: string, fixtureKey: string): Promise<void> {
    const data = readFixtureData(fixtureKey);
    await MainPage.setUrl(url);
    await MainPage.addAcceptHeader();
    await MainPage.addTokenHeader(data.user_token as string);
}

export async function setupGetRequestWithInvalidToken(url: string, fixtureKey: string): Promise<void> {
    const data = readFixtureData(fixtureKey);
    await MainPage.setUrl(url);
    await MainPage.addAcceptHeader();
    await MainPage.addInvalidTokenHeader(data.user_token as string);
}

export async function setupPostRequestWithToken(url: string, body: string, fixtureKey: string): Promise<void> {
    const data = readFixtureData(fixtureKey);
    await MainPage.selectHttpMethod('POST');
    await MainPage.setUrl(url);
    await MainPage.addAcceptHeader();
    await MainPage.addContentTypeHeader();
    await MainPage.addTokenHeader(data.user_token as string);
    await MainPage.setJsonBody(body);
}

export async function setupPostRequestWithInvalidToken(url: string, body: string, fixtureKey: string): Promise<void> {
    const data = readFixtureData(fixtureKey);
    await MainPage.selectHttpMethod('POST');
    await MainPage.setUrl(url);
    await MainPage.addAcceptHeader();
    await MainPage.addContentTypeHeader();
    await MainPage.addInvalidTokenHeader(data.user_token as string);
    await MainPage.setJsonBody(body);
}

export async function setupPutRequestWithToken(url: string, body: string, fixtureKey: string): Promise<void> {
    const data = readFixtureData(fixtureKey);
    await MainPage.selectHttpMethod('PUT');
    await MainPage.setUrl(url);
    await MainPage.addAcceptHeader();
    await MainPage.addContentTypeHeader();
    await MainPage.addTokenHeader(data.user_token as string);
    await MainPage.setJsonBody(body);
}

export async function setupPutRequestWithInvalidToken(url: string, body: string, fixtureKey: string): Promise<void> {
    const data = readFixtureData(fixtureKey);
    await MainPage.selectHttpMethod('PUT');
    await MainPage.setUrl(url);
    await MainPage.addAcceptHeader();
    await MainPage.addContentTypeHeader();
    await MainPage.addInvalidTokenHeader(data.user_token as string);
    await MainPage.setJsonBody(body);
}

export async function setupPatchRequestWithToken(url: string, body: string, fixtureKey: string): Promise<void> {
    const data = readFixtureData(fixtureKey);
    await MainPage.selectHttpMethod('PATCH');
    await MainPage.setUrl(url);
    await MainPage.addAcceptHeader();
    await MainPage.addContentTypeHeader();
    await MainPage.addTokenHeader(data.user_token as string);
    await MainPage.setJsonBody(body);
}

export async function setupPatchRequestWithInvalidToken(url: string, body: string, fixtureKey: string): Promise<void> {
    const data = readFixtureData(fixtureKey);
    await MainPage.selectHttpMethod('PATCH');
    await MainPage.setUrl(url);
    await MainPage.addAcceptHeader();
    await MainPage.addContentTypeHeader();
    await MainPage.addInvalidTokenHeader(data.user_token as string);
    await MainPage.setJsonBody(body);
}

export async function setupDeleteRequestWithToken(url: string, fixtureKey: string): Promise<void> {
    const data = readFixtureData(fixtureKey);
    await MainPage.selectHttpMethod('DELETE');
    await MainPage.setUrl(url);
    await MainPage.addAcceptHeader();
    await MainPage.addTokenHeader(data.user_token as string);
}

export async function setupDeleteRequestWithInvalidToken(url: string, fixtureKey: string): Promise<void> {
    const data = readFixtureData(fixtureKey);
    await MainPage.selectHttpMethod('DELETE');
    await MainPage.setUrl(url);
    await MainPage.addAcceptHeader();
    await MainPage.addInvalidTokenHeader(data.user_token as string);
}

export async function sendAndGetResponse(): Promise<Record<string, unknown>> {
    await MainPage.clickSend();
    return ResponsePage.getResponseJson();
}
