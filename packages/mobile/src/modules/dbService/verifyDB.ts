import type { DB } from '@op-engineering/op-sqlite'

import tables from './tables'

const rxp = /\n|\s|;|--.+/g
export default async (db: DB) => {
  const result = (await db.execute('SELECT type,name,tbl_name,sql FROM "main".sqlite_master WHERE sql NOT NULL;')).rows as Array<{
    type: string
    name: string
    tbl_name: string
    sql: string
  }>
  const dbTableMap = new Map<string, string>()
  for (const info of result) dbTableMap.set(info.name, info.sql.replace(rxp, ''))
  return Array.from(tables.entries()).every(([name, sql]) => {
    const dbSql = dbTableMap.get(name)
    // if (!(dbSql && dbSql == sql.replace(rxp, ''))) {
    //   console.log('dbSql：', dbSql, '\nsql：', sql.replace(rxp, ''))
    // }
    // return true
    return dbSql && dbSql == sql.replace(rxp, '')
  })
  // console.log(dbTableMap)
  // for (const [name, sql] of tables.entries()) {
  //   const dbSql = dbTableMap.get(name)
  //   if (dbSql) {
  //     if (dbSql == sql.replace(rxp, '')) continue
  //     console.log(dbSql)
  //     console.log(sql.replace(rxp, ''))
  //   } else {
  //     console.log(name)
  //   }
  // }
  // if (result.every((info) => { tables.includes() }))
}
