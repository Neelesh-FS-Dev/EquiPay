import SQLite, {
  SQLiteDatabase,
  Transaction,
  ResultSet,
} from 'react-native-sqlite-storage';

SQLite.enablePromise(true);

let db: SQLiteDatabase | null = null;

export const getDatabase = async (): Promise<SQLiteDatabase> => {
  if (db) {
    return db;
  }
  db = await SQLite.openDatabase({
    name: 'equipay.db',
    location: 'default',
  });
  await db.executeSql('PRAGMA journal_mode = WAL;');
  await db.executeSql('PRAGMA foreign_keys = ON;');
  return db;
};

export const executeSql = async (
  sql: string,
  params: any[] = [],
): Promise<ResultSet> => {
  const database = await getDatabase();
  const [result] = await database.executeSql(sql, params);
  return result;
};

export const executeTransaction = async (
  queries: { sql: string; params?: any[] }[],
): Promise<void> => {
  const database = await getDatabase();
  await database.transaction((tx: Transaction) => {
    for (const query of queries) {
      tx.executeSql(query.sql, query.params ?? []);
    }
  });
};

export const closeDatabase = async (): Promise<void> => {
  if (db) {
    await db.close();
    db = null;
  }
};
