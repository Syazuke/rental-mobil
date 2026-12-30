import mysql from "mysql2/promise";

export function getPool() {
  if (!globalThis.mysqlPool) {
    globalThis.mysqlPool = mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      ssl: process.env.DB_SSL === "true" ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined,
      connectionLimit: 3,
      dateStrings: true,
      timezone: "+07:00",
      charset: "utf8mb4",
    });
    globalThis.mysqlPool.pool.on("connection", (conn) => conn.query("SET time_zone = '+07:00'"));
  }
  return globalThis.mysqlPool;
}

export async function query(sql, params = []) {
  const [rows] = await getPool().execute(sql, params);
  return rows;
}

export async function transaction(work) {
  const conn = await getPool().getConnection();
  try {
    await conn.beginTransaction();
    const result = await work(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}