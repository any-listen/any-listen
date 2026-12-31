import { DB_NAME, LIST_IDS } from '@any-listen/common/constants'
import { IOS_LIBRARY_PATH, ANDROID_DATABASE_PATH, open, type DB, type Scalar, type Transaction } from '@op-engineering/op-sqlite'
import { Platform } from 'react-native'

// import { initBackupTask, initBackupPath } from './backupTask'
// import migrateData from './migrate'
import tables, { DB_VERSION } from './tables'
import verifyDB from './verifyDB'

let db: DB

const initTables = async (db: DB) => {
  let now = Date.now()
  let defaultMetadata = `{"playCount":0,"playTime":0,"createTime":${now},"updateTime":0,"posTime":0}`
  const sqlStatements = Array.from(tables.values())
  sqlStatements.push(
    `
    INSERT INTO "main"."metadata" ("field_name", "field_value") VALUES
      ('db_version', '${DB_VERSION}'),
      ('play_count', '0'),
      ('play_time', '0');
    `,
    `
    INSERT INTO "main"."my_list" ("id", "name", "type", "parent_id", "meta", "position") VALUES
      ('${LIST_IDS.DEFAULT}', 'default', '${LIST_IDS.DEFAULT}', null, '${defaultMetadata}', 0),
      ('${LIST_IDS.LOVE}', 'love', '${LIST_IDS.DEFAULT}', null, '${defaultMetadata}', 0),
      ('${LIST_IDS.LAST_PLAYED}', 'last_played', '${LIST_IDS.DEFAULT}', null, '${defaultMetadata}', 0);
    `
  )
  await db.executeBatch(sqlStatements.map((sql) => [sql.trim()]))
}

// export const backupDB = async (dataPath: string, nativeBindingPath: string, backupPath: string) => {
//   const databasePath = path.join(dataPath, DB_NAME)
//   const nativeBinding = path.join(__dirname, nativeBindingPath)
//   const db = new Database(databasePath, { nativeBinding })
//   await db.backup(backupPath)
//   db.close()
//   await removeDB(dataPath)
// }

export const getDBPath = () => {
  return Platform.OS === 'ios' ? (IOS_LIBRARY_PATH as string) : (ANDROID_DATABASE_PATH as string)
}

// 打开、初始化数据库
export const init = async (dataPath: string): Promise<boolean | null> => {
  let dbFileExists = true

  try {
    db = open({ name: DB_NAME, failOnCreate: true, location: dataPath })
  } catch (error) {
    console.log(error)
    db = open({ name: DB_NAME, location: dataPath })
    await initTables(db)
    dbFileExists = false
  }
  await db.executeRaw('PRAGMA journal_mode = WAL')

  // if (dbFileExists) migrateData(db)

  // https://www.sqlite.org/pragma.html#pragma_optimize
  // TODO: Scheduled exec, backup
  if (dbFileExists) await db.executeRaw('PRAGMA optimize;')
  if (!(await verifyDB(db))) {
    db.close()
    return null
  }
  // initBackupPath(getDefaultAutoBackupPath(dataPath), backupPath || '')
  // await initBackupTask(db)

  // https://www.sqlite.org/lang_vacuum.html
  // db.exec('VACUUM "main"')

  // process.on('exit', () => {
  //   db.close()
  // })
  console.log('db inited')
  // require('./test')
  return dbFileExists
}

export const closeDB = () => {
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  if (!db) return
  db.close()
  db = null as unknown as DB
}

// 获取数据库实例
export const getDB = (): DB => db

const getParams = (params: unknown, sql: string): Scalar[] => {
  if (params == null) return []
  if (Array.isArray(params)) return params as Scalar[]
  if (typeof params !== 'object') return [params as Scalar]

  const namedParams = [...new Set(sql.match(/[@:$][\w]+/g) ?? [])]
  const values = params as Record<string, Scalar>
  return namedParams.length ? namedParams.map((name) => values[name.slice(1)]) : Object.values(values)
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export const dbPrepare = <T extends {} | unknown[] = [], R = undefined>(sql: string, transaction?: Transaction) => {
  const execute = async (params?: T) => {
    const values = getParams(params, sql)
    return transaction ? transaction.execute(sql, values) : db.execute(sql, values)
  }
  return {
    run: async (params?: T) => {
      const result = await execute(params)
      return { changes: result.rowsAffected, lastInsertRowid: result.insertId ?? 0 }
    },
    get: async (params?: T): Promise<R | undefined> => (await execute(params)).rows[0] as R | undefined,
    all: async (params?: T): Promise<R[]> => (await execute(params)).rows as R[],
  }
}

export const dbTransaction = async <R>(callback: (transaction: Transaction) => R | Promise<R>): Promise<R> => {
  let result!: R
  await db.transaction(async (transaction) => {
    result = await callback(transaction)
  })
  return result
}

export type { Transaction }
