import { faker } from '@faker-js/faker';

export const generateUserData = () => ({
    user_name: faker.person.fullName(),
    user_email: faker.internet.exampleEmail().toLowerCase(),
    user_password: faker.internet.password({ length: 8 }),
});

export const generateNoteData = () => ({
    note_title: faker.word.words(3),
    note_description: faker.word.words(5),
    note_category: faker.helpers.arrayElement(['Home', 'Work', 'Personal'] as const),
});

export const generateNoteUpdateData = () => ({
    note_title: faker.word.words(3),
    note_description: faker.word.words(5),
    note_category: faker.helpers.arrayElement(['Home', 'Work', 'Personal'] as const),
    note_completed: faker.datatype.boolean(),
});

export const generateUserProfileUpdateData = () => ({
    name: faker.person.fullName(),
    phone: faker.string.numeric({ length: 12 }),
    company: faker.internet.username(),
});

export const generatePassword = (): string => faker.internet.password({ length: 8 });

export const generateFixtureKey = (): string => faker.finance.creditCardNumber();
