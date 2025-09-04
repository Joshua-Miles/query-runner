import { Report } from "./Report";

export type Site = {
    name: string,
    domain: string,
    database_name: string
}

export abstract class GuideDBReport extends Report {

    async run() {
        const sql = this.getQuery();
        await GuideDBReport.forEachSite(async site => {
            console.log(`Querying ${site.domain}...`)
            const results = await GuideDBReport.query(sql);
            for (let result of results) {
                this.results.push({
                    site_domain: site.domain,
                    ...result
                })
            }
        })
    }

    static async forEachSite(callback: (site: Site, i: number, sites: Site[]) => any) {
        const sites = await this.getSites();
        for (let i = 0; i < sites.length; i ++) {
            const site = sites[i];
            if (site.database_name !== 'aurora-us-east-1') {
                console.log(`SKIPPED ${site.name} (on ${site.database_name})`)
                continue;
            }
            await this.changeDB(`${site.name}_guide`);
            await callback(site, i, sites);
        }
    }

    static async getSites(): Promise<Site[]> {
        await this.changeDB('sites');
        if (process.env.NODE_ENV === 'test') {
            if (process.env.SITE) {
                let result = await this.query(`
                    SELECT name, database_name, domain FROM site_index
                    WHERE name = '${process.env.SITE}';
                `);
                if (!result.length) throw Error(`Could not find site "${process.env.SITE}"`)
                return result;
            } else {
                throw Error('Attempted to run in test mode without providing a SITE environment variable')
            }
        }
        if (process.env.INCLUDE_INTERNAL_AND_DISABLED) {
            return await this.query(`
                SELECT name, database_name, domain FROM site_index
                WHERE status NOT IN ('base', 'deleted');
            `);
        }
        return await this.query(`
            SELECT name, database_name, domain FROM site_index
            WHERE status NOT IN ('disabled', 'deleted') AND type != 'internal' AND siteid != 1;
        `);
    }
}
