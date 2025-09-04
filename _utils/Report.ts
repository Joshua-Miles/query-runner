import { getDBConnection } from "./Connection";
import { join } from 'path';
import { createObjectCsvWriter } from 'csv-writer';
import { ensureDirectory } from "./ensureDirectory";
import { homedir } from 'os'

const OUTPUT_PATH = join(homedir(), 'Desktop')

export abstract class Report {

    results: any[] = []

    abstract name: string

    db?: string = undefined;

    abstract getQuery(): string

    async run() {
        if (this.db) await Report.changeDB(this.db);
        const sql = this.getQuery();
        this.results = await Report.query(sql);
    }

    async export() {
        const reportsFolder = OUTPUT_PATH;
        await ensureDirectory(reportsFolder);
        const firstRecord = this.results.reduce( (resultWithMostKeys, result) => Object.keys(resultWithMostKeys).length > Object.keys(result).length ? resultWithMostKeys : result);
        const fileName = `${this.name}.csv`
        const writer = createObjectCsvWriter({
            path: join(reportsFolder, fileName),
            header: Object.keys(firstRecord).map( key => ({
                id: key,
                title: key
            }))
        })
        await writer.writeRecords(this.results)
    }

    static query(sql: string): Promise<any[]> {
        return new Promise( async (resolve, reject) => {
            const connection = await getDBConnection()
            await connection.query(sql, (err, result) => err ? reject(err) : resolve(result));
        })
    }

    static changeDB(database: string) {
        return new Promise<void>( async (resolve, reject) => {
            const connection = await getDBConnection()
            await connection.changeUser({ database }, function(err) {
                if (err) reject(err);
                resolve();
            });
        })
    }

    private getDate() {
        const now = new Date();
        const year = now.getFullYear();
        const month = (now.getMonth() + 1).toString().padStart(2, '0')
        const date = now.getDate();
        return `${year}-${month}-${date}`;
    }
}

