import { execSync } from 'child_process';
import {
    createFixtureKey,
    createUserViaApi,
    logInUserViaApi,
    deleteUserViaApi,
    createNoteViaApi,
    create2ndNoteViaApi,
    deleteJsonFile,
    readFixtureData,
    API_MESSAGES,
    increasingRequestResponseTimeout,
    sendAndGetResponse,
    setupPostRequestWithToken,
    setupPostRequestWithInvalidToken,
    setupGetRequestWithToken,
    setupGetRequestWithInvalidToken,
    setupPutRequestWithToken,
    setupPutRequestWithInvalidToken,
    setupPatchRequestWithToken,
    setupPatchRequestWithInvalidToken,
    setupDeleteRequestWithToken,
    setupDeleteRequestWithInvalidToken,
} from '../support/commands';
import { generateNoteData, generateNoteUpdateData } from '../../data/faker';
import { reportFailedTest } from '../support/jira-reporter';

const BASE_API = 'https://practice.expandtesting.com/notes/api';

describe('notes test', () => {
    let fixtureKey: string;

    beforeEach(async () => {
        execSync('adb shell svc wifi disable');
        await driver.pause(5000);
    });

    it('TC200 - create note @notes @positive', async () => {
        const startTime = Date.now();
        try {
            fixtureKey = createFixtureKey();
            await createUserViaApi(fixtureKey);
            await logInUserViaApi(fixtureKey);
            const data = readFixtureData(fixtureKey);
            const note = generateNoteData();

            await increasingRequestResponseTimeout();

            const body = JSON.stringify({
                title: note.note_title,
                description: note.note_description,
                category: note.note_category,
            });
            await setupPostRequestWithToken(`${BASE_API}/notes`, body, fixtureKey);
            const responseJson = await sendAndGetResponse();

            expect(responseJson.success).toBe(true);
            expect(Number(responseJson.status)).toBe(200);
            expect(responseJson.message).toBe(API_MESSAGES.NOTE_SUCCESSFULLY_CREATED);

            const respData = responseJson.data as Record<string, unknown>;
            expect(respData.title).toBe(note.note_title);
            expect(respData.description).toBe(note.note_description);
            expect(respData.category).toBe(note.note_category);

            await deleteUserViaApi(fixtureKey);
            deleteJsonFile(fixtureKey);
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC200 - create note @notes @positive', 'notes.e2e.ts', duration, errMsg);
            throw error;
        }
    });

    it('TC201 - create note br (bad request) @notes @negative', async () => {
        const startTime = Date.now();
        try {
            fixtureKey = createFixtureKey();
            await createUserViaApi(fixtureKey);
            await logInUserViaApi(fixtureKey);

            await increasingRequestResponseTimeout();

            const body = JSON.stringify({
                title: 'Test Note',
                description: 'Test Description',
                category: 'InvalidCategory',
            });
            await setupPostRequestWithToken(`${BASE_API}/notes`, body, fixtureKey);
            const responseJson = await sendAndGetResponse();

            expect(responseJson.success).toBe(false);
            expect(Number(responseJson.status)).toBe(400);
            expect(responseJson.message).toBe(API_MESSAGES.CATEGORY_INVALID);

            await deleteUserViaApi(fixtureKey);
            deleteJsonFile(fixtureKey);
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC201 - create note br @notes @negative', 'notes.e2e.ts', duration, errMsg);
            throw error;
        }
    });

    it('TC202 - create note ur (unauthorized) @notes @negative', async () => {
        const startTime = Date.now();
        try {
            fixtureKey = createFixtureKey();
            await createUserViaApi(fixtureKey);
            await logInUserViaApi(fixtureKey);
            const note = generateNoteData();

            await increasingRequestResponseTimeout();

            const body = JSON.stringify({
                title: note.note_title,
                description: note.note_description,
                category: note.note_category,
            });
            await setupPostRequestWithInvalidToken(`${BASE_API}/notes`, body, fixtureKey);
            const responseJson = await sendAndGetResponse();

            expect(responseJson.success).toBe(false);
            expect(Number(responseJson.status)).toBe(401);
            expect(responseJson.message).toBe(API_MESSAGES.ACCESS_TOKEN_INVALID);

            await deleteUserViaApi(fixtureKey);
            deleteJsonFile(fixtureKey);
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC202 - create note ur @notes @negative', 'notes.e2e.ts', duration, errMsg);
            throw error;
        }
    });

    it('TC210 - get notes @notes @positive', async () => {
        const startTime = Date.now();
        try {
            fixtureKey = createFixtureKey();
            await createUserViaApi(fixtureKey);
            await logInUserViaApi(fixtureKey);
            await createNoteViaApi(fixtureKey);
            await create2ndNoteViaApi(fixtureKey);

            await increasingRequestResponseTimeout();

            await setupGetRequestWithToken(`${BASE_API}/notes`, fixtureKey);
            const responseJson = await sendAndGetResponse();

            expect(responseJson.success).toBe(true);
            expect(Number(responseJson.status)).toBe(200);
            expect(responseJson.message).toBe(API_MESSAGES.NOTES_SUCCESSFULLY_RETRIEVED);
            expect(Array.isArray(responseJson.data)).toBe(true);

            await deleteUserViaApi(fixtureKey);
            deleteJsonFile(fixtureKey);
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC210 - get notes @notes @positive', 'notes.e2e.ts', duration, errMsg);
            throw error;
        }
    });

    it('TC211 - get notes ur (unauthorized) @notes @negative', async () => {
        const startTime = Date.now();
        try {
            fixtureKey = createFixtureKey();
            await createUserViaApi(fixtureKey);
            await logInUserViaApi(fixtureKey);
            await createNoteViaApi(fixtureKey);

            await increasingRequestResponseTimeout();

            await setupGetRequestWithInvalidToken(`${BASE_API}/notes`, fixtureKey);
            const responseJson = await sendAndGetResponse();

            expect(responseJson.success).toBe(false);
            expect(Number(responseJson.status)).toBe(401);
            expect(responseJson.message).toBe(API_MESSAGES.ACCESS_TOKEN_INVALID);

            await deleteUserViaApi(fixtureKey);
            deleteJsonFile(fixtureKey);
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC211 - get notes ur @notes @negative', 'notes.e2e.ts', duration, errMsg);
            throw error;
        }
    });

    it('TC220 - get note @notes @positive', async () => {
        const startTime = Date.now();
        try {
            fixtureKey = createFixtureKey();
            await createUserViaApi(fixtureKey);
            await logInUserViaApi(fixtureKey);
            await createNoteViaApi(fixtureKey);
            const data = readFixtureData(fixtureKey);

            await increasingRequestResponseTimeout();

            await setupGetRequestWithToken(`${BASE_API}/notes/${data.note_id}`, fixtureKey);
            const responseJson = await sendAndGetResponse();

            expect(responseJson.success).toBe(true);
            expect(Number(responseJson.status)).toBe(200);
            expect(responseJson.message).toBe(API_MESSAGES.NOTE_SUCCESSFULLY_RETRIEVED);

            const respData = responseJson.data as Record<string, unknown>;
            expect(respData.id).toBe(data.note_id);
            expect(respData.title).toBe(data.note_title);
            expect(respData.description).toBe(data.note_description);
            expect(respData.category).toBe(data.note_category);

            await deleteUserViaApi(fixtureKey);
            deleteJsonFile(fixtureKey);
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC220 - get note @notes @positive', 'notes.e2e.ts', duration, errMsg);
            throw error;
        }
    });

    it('TC221 - get note ur (unauthorized) @notes @negative', async () => {
        const startTime = Date.now();
        try {
            fixtureKey = createFixtureKey();
            await createUserViaApi(fixtureKey);
            await logInUserViaApi(fixtureKey);
            await createNoteViaApi(fixtureKey);
            const data = readFixtureData(fixtureKey);

            await increasingRequestResponseTimeout();

            await setupGetRequestWithInvalidToken(`${BASE_API}/notes/${data.note_id}`, fixtureKey);
            const responseJson = await sendAndGetResponse();

            expect(responseJson.success).toBe(false);
            expect(Number(responseJson.status)).toBe(401);
            expect(responseJson.message).toBe(API_MESSAGES.ACCESS_TOKEN_INVALID);

            await deleteUserViaApi(fixtureKey);
            deleteJsonFile(fixtureKey);
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC221 - get note ur @notes @negative', 'notes.e2e.ts', duration, errMsg);
            throw error;
        }
    });

    it('TC230 - update note @notes @positive', async () => {
        const startTime = Date.now();
        try {
            fixtureKey = createFixtureKey();
            await createUserViaApi(fixtureKey);
            await logInUserViaApi(fixtureKey);
            await createNoteViaApi(fixtureKey);
            const data = readFixtureData(fixtureKey);
            const noteUpdate = generateNoteUpdateData();

            await increasingRequestResponseTimeout();

            const body = JSON.stringify({
                title: noteUpdate.note_title,
                description: noteUpdate.note_description,
                category: noteUpdate.note_category,
                completed: noteUpdate.note_completed,
            });
            await setupPutRequestWithToken(`${BASE_API}/notes/${data.note_id}`, body, fixtureKey);
            const responseJson = await sendAndGetResponse();

            expect(responseJson.success).toBe(true);
            expect(Number(responseJson.status)).toBe(200);
            expect(responseJson.message).toBe(API_MESSAGES.NOTE_SUCCESSFULLY_UPDATED);

            const respData = responseJson.data as Record<string, unknown>;
            expect(respData.title).toBe(noteUpdate.note_title);
            expect(respData.description).toBe(noteUpdate.note_description);
            expect(respData.category).toBe(noteUpdate.note_category);
            expect(respData.completed).toBe(noteUpdate.note_completed);

            await deleteUserViaApi(fixtureKey);
            deleteJsonFile(fixtureKey);
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC230 - update note @notes @positive', 'notes.e2e.ts', duration, errMsg);
            throw error;
        }
    });

    it('TC231 - update note br (bad request) @notes @negative', async () => {
        const startTime = Date.now();
        try {
            fixtureKey = createFixtureKey();
            await createUserViaApi(fixtureKey);
            await logInUserViaApi(fixtureKey);
            await createNoteViaApi(fixtureKey);
            const data = readFixtureData(fixtureKey);

            await increasingRequestResponseTimeout();

            const body = JSON.stringify({
                title: data.note_title,
                description: data.note_description,
                category: 'InvalidCategory',
                completed: false,
            });
            await setupPutRequestWithToken(`${BASE_API}/notes/${data.note_id}`, body, fixtureKey);
            const responseJson = await sendAndGetResponse();

            expect(responseJson.success).toBe(false);
            expect(Number(responseJson.status)).toBe(400);
            expect(responseJson.message).toBe(API_MESSAGES.CATEGORY_INVALID);

            await deleteUserViaApi(fixtureKey);
            deleteJsonFile(fixtureKey);
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC231 - update note br @notes @negative', 'notes.e2e.ts', duration, errMsg);
            throw error;
        }
    });

    it('TC232 - update note ur (unauthorized) @notes @negative', async () => {
        const startTime = Date.now();
        try {
            fixtureKey = createFixtureKey();
            await createUserViaApi(fixtureKey);
            await logInUserViaApi(fixtureKey);
            await createNoteViaApi(fixtureKey);
            const data = readFixtureData(fixtureKey);
            const noteUpdate = generateNoteUpdateData();

            await increasingRequestResponseTimeout();

            const body = JSON.stringify({
                title: noteUpdate.note_title,
                description: noteUpdate.note_description,
                category: noteUpdate.note_category,
                completed: noteUpdate.note_completed,
            });
            await setupPutRequestWithInvalidToken(`${BASE_API}/notes/${data.note_id}`, body, fixtureKey);
            const responseJson = await sendAndGetResponse();

            expect(responseJson.success).toBe(false);
            expect(Number(responseJson.status)).toBe(401);
            expect(responseJson.message).toBe(API_MESSAGES.ACCESS_TOKEN_INVALID);

            await deleteUserViaApi(fixtureKey);
            deleteJsonFile(fixtureKey);
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC232 - update note ur @notes @negative', 'notes.e2e.ts', duration, errMsg);
            throw error;
        }
    });

    it('TC240 - update note status @notes @positive', async () => {
        const startTime = Date.now();
        try {
            fixtureKey = createFixtureKey();
            await createUserViaApi(fixtureKey);
            await logInUserViaApi(fixtureKey);
            await createNoteViaApi(fixtureKey);
            const data = readFixtureData(fixtureKey);

            await increasingRequestResponseTimeout();

            const body = JSON.stringify({ completed: !data.note_completed });
            await setupPatchRequestWithToken(`${BASE_API}/notes/${data.note_id}`, body, fixtureKey);
            const responseJson = await sendAndGetResponse();

            expect(responseJson.success).toBe(true);
            expect(Number(responseJson.status)).toBe(200);
            expect(responseJson.message).toBe(API_MESSAGES.NOTE_SUCCESSFULLY_UPDATED);

            const respData = responseJson.data as Record<string, unknown>;
            expect(respData.completed).toBe(!data.note_completed);

            await deleteUserViaApi(fixtureKey);
            deleteJsonFile(fixtureKey);
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC240 - update note status @notes @positive', 'notes.e2e.ts', duration, errMsg);
            throw error;
        }
    });

    it('TC241 - update note status br (bad request) @notes @negative', async () => {
        const startTime = Date.now();
        try {
            fixtureKey = createFixtureKey();
            await createUserViaApi(fixtureKey);
            await logInUserViaApi(fixtureKey);
            await createNoteViaApi(fixtureKey);
            const data = readFixtureData(fixtureKey);

            await increasingRequestResponseTimeout();

            const body = JSON.stringify({ completed: 'notboolean' });
            await setupPatchRequestWithToken(`${BASE_API}/notes/${data.note_id}`, body, fixtureKey);
            const responseJson = await sendAndGetResponse();

            expect(responseJson.success).toBe(false);
            expect(Number(responseJson.status)).toBe(400);
            expect(responseJson.message).toBe(API_MESSAGES.NOTE_COMPLETED_MUST_BE_BOOLEAN);

            await deleteUserViaApi(fixtureKey);
            deleteJsonFile(fixtureKey);
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC241 - update note status br @notes @negative', 'notes.e2e.ts', duration, errMsg);
            throw error;
        }
    });

    it('TC242 - update note status ur (unauthorized) @notes @negative', async () => {
        const startTime = Date.now();
        try {
            fixtureKey = createFixtureKey();
            await createUserViaApi(fixtureKey);
            await logInUserViaApi(fixtureKey);
            await createNoteViaApi(fixtureKey);
            const data = readFixtureData(fixtureKey);

            await increasingRequestResponseTimeout();

            const body = JSON.stringify({ completed: !data.note_completed });
            await setupPatchRequestWithInvalidToken(`${BASE_API}/notes/${data.note_id}`, body, fixtureKey);
            const responseJson = await sendAndGetResponse();

            expect(responseJson.success).toBe(false);
            expect(Number(responseJson.status)).toBe(401);
            expect(responseJson.message).toBe(API_MESSAGES.ACCESS_TOKEN_INVALID);

            await deleteUserViaApi(fixtureKey);
            deleteJsonFile(fixtureKey);
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC242 - update note status ur @notes @negative', 'notes.e2e.ts', duration, errMsg);
            throw error;
        }
    });

    it('TC250 - delete note @notes @positive', async () => {
        const startTime = Date.now();
        try {
            fixtureKey = createFixtureKey();
            await createUserViaApi(fixtureKey);
            await logInUserViaApi(fixtureKey);
            await createNoteViaApi(fixtureKey);
            const data = readFixtureData(fixtureKey);

            await increasingRequestResponseTimeout();

            await setupDeleteRequestWithToken(`${BASE_API}/notes/${data.note_id}`, fixtureKey);
            const responseJson = await sendAndGetResponse();

            expect(responseJson.success).toBe(true);
            expect(Number(responseJson.status)).toBe(200);
            expect(responseJson.message).toBe(API_MESSAGES.NOTE_SUCCESSFULLY_DELETED);

            await deleteUserViaApi(fixtureKey);
            deleteJsonFile(fixtureKey);
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC250 - delete note @notes @positive', 'notes.e2e.ts', duration, errMsg);
            throw error;
        }
    });

    it('TC251 - delete note br (bad request) @notes @negative', async () => {
        const startTime = Date.now();
        try {
            fixtureKey = createFixtureKey();
            await createUserViaApi(fixtureKey);
            await logInUserViaApi(fixtureKey);

            await increasingRequestResponseTimeout();

            await setupDeleteRequestWithToken(`${BASE_API}/notes/invalidnoteid`, fixtureKey);
            const responseJson = await sendAndGetResponse();

            expect(responseJson.success).toBe(false);
            expect(Number(responseJson.status)).toBe(400);
            expect(responseJson.message).toBe(API_MESSAGES.NOTE_ID_MUST_BE_VALID);

            await deleteUserViaApi(fixtureKey);
            deleteJsonFile(fixtureKey);
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC251 - delete note br @notes @negative', 'notes.e2e.ts', duration, errMsg);
            throw error;
        }
    });

    it('TC252 - delete note ur (unauthorized) @notes @negative', async () => {
        const startTime = Date.now();
        try {
            fixtureKey = createFixtureKey();
            await createUserViaApi(fixtureKey);
            await logInUserViaApi(fixtureKey);
            await createNoteViaApi(fixtureKey);
            const data = readFixtureData(fixtureKey);

            await increasingRequestResponseTimeout();

            await setupDeleteRequestWithInvalidToken(`${BASE_API}/notes/${data.note_id}`, fixtureKey);
            const responseJson = await sendAndGetResponse();

            expect(responseJson.success).toBe(false);
            expect(Number(responseJson.status)).toBe(401);
            expect(responseJson.message).toBe(API_MESSAGES.ACCESS_TOKEN_INVALID);

            await deleteUserViaApi(fixtureKey);
            deleteJsonFile(fixtureKey);
        } catch (error) {
            const duration = Date.now() - startTime;
            const errMsg = error instanceof Error ? error.message : String(error);
            await reportFailedTest('TC252 - delete note ur @notes @negative', 'notes.e2e.ts', duration, errMsg);
            throw error;
        }
    });
});
