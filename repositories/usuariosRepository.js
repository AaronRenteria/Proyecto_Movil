import * as SQLite from 'expo-sqlite';
import { obtenerBaseDatos, NOMBRE_BASE } from '../database/database';

export async function consultar(sql, parametros = []) {
    const db = await obtenerBaseDatos();
    return db.getAllAsync(sql, parametros);
}

export async function primero(sql, parametros = []) {
    const db = await obtenerBaseDatos();
    return db.getFirstAsync(sql, parametros);
}

export async function ejecutar(sql, parametros = []) {
    const db = await obtenerBaseDatos();
    return db.runAsync(sql, parametros);
}

// Las operaciones relacionadas se completan juntas o se deshacen juntas.
export async function transaccion(operacion) {
    await obtenerBaseDatos();
    const db = await SQLite.openDatabaseAsync(NOMBRE_BASE, { useNewConnection: true });
    let iniciada = false;
    try {
        await db.execAsync('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000; BEGIN IMMEDIATE;');
        iniciada = true;
        const resultado = await operacion(db);
        await db.execAsync('COMMIT');
        iniciada = false;
        return resultado;
    } catch (error) {
        if (iniciada) await db.execAsync('ROLLBACK');
        throw error;
    } finally {
        await db.closeAsync();
    }
}
