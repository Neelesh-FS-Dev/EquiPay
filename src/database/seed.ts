import { executeSql } from './connection';
import { createUser, createGroup, createExpense } from './helpers';

export const seedDatabase = async (): Promise<void> => {
  const existingUsers = await executeSql('SELECT COUNT(*) as count FROM users');
  if (existingUsers.rows.item(0).count > 0) {
    return;
  }

  const alice = await createUser('Alice');
  const bob = await createUser('Bob');
  const charlie = await createUser('Charlie');
  const diana = await createUser('Diana');

  const tripGroup = await createGroup(
    'Goa Trip',
    'Weekend getaway expenses',
    'beach',
    [alice.id, bob.id, charlie.id, diana.id],
  );

  const flatGroup = await createGroup(
    'Flat 402',
    'Monthly shared expenses',
    'home',
    [alice.id, bob.id, charlie.id],
  );

  // Goa Trip expenses
  await createExpense(tripGroup.id, 'Hotel booking', 12000, alice.id, 'equal', [
    { userId: alice.id, amount: 3000 },
    { userId: bob.id, amount: 3000 },
    { userId: charlie.id, amount: 3000 },
    { userId: diana.id, amount: 3000 },
  ]);

  await createExpense(
    tripGroup.id,
    'Dinner at beach shack',
    3200,
    bob.id,
    'equal',
    [
      { userId: alice.id, amount: 800 },
      { userId: bob.id, amount: 800 },
      { userId: charlie.id, amount: 800 },
      { userId: diana.id, amount: 800 },
    ],
  );

  await createExpense(
    tripGroup.id,
    'Scuba diving',
    8000,
    charlie.id,
    'unequal',
    [
      { userId: alice.id, amount: 2500 },
      { userId: bob.id, amount: 2500 },
      { userId: charlie.id, amount: 3000 },
    ],
  );

  await createExpense(tripGroup.id, 'Cab fares', 2400, diana.id, 'equal', [
    { userId: alice.id, amount: 600 },
    { userId: bob.id, amount: 600 },
    { userId: charlie.id, amount: 600 },
    { userId: diana.id, amount: 600 },
  ]);

  // Flat expenses
  await createExpense(
    flatGroup.id,
    'Electricity bill',
    3600,
    alice.id,
    'equal',
    [
      { userId: alice.id, amount: 1200 },
      { userId: bob.id, amount: 1200 },
      { userId: charlie.id, amount: 1200 },
    ],
  );

  await createExpense(flatGroup.id, 'Groceries', 2100, bob.id, 'percentage', [
    { userId: alice.id, amount: 840 },
    { userId: bob.id, amount: 630 },
    { userId: charlie.id, amount: 630 },
  ]);

  await createExpense(flatGroup.id, 'Wi-Fi bill', 1500, charlie.id, 'equal', [
    { userId: alice.id, amount: 500 },
    { userId: bob.id, amount: 500 },
    { userId: charlie.id, amount: 500 },
  ]);
};
