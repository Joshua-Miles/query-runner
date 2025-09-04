import { getDBConnection } from './_utils/Connection';
import { SiteSummaryReport } from './_utils/SiteSummaryReport';
import { readFileSync } from 'fs';
require('dotenv').config();

class Report extends SiteSummaryReport {
    name = `query-results-${Date.now()}`
    
    getQueries(): string[] {
        const sql = readFileSync('./query.sql');
        return sql.toString().split(';').filter(str => str.trim().length !== 0);
    }
}

async function main() {
    await SiteSummaryReport.runBatch([ new Report() ])
   

    const connection = await getDBConnection();
    connection.end();
}

main();
