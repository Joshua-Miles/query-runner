import { GuideDBReport, Site } from "./GuideDBReport";

export abstract class SiteSummaryReport extends GuideDBReport {

    getQuery(): string {
        throw Error('SiteSummaryReports do not implement "getQuery"');
    }

    abstract getQueries(site: Site): string[]

    async run() {
        await SiteSummaryReport.forEachSite(async site => {
            console.log(`Querying ${site.domain}...`)
            await this.runForSite(site);
        })
    }

    protected async prep(): Promise<void> {

    }

    private async runForSite(site: Site) {
        const queries = this.getQueries(site);
        let siteSummary = {
            site_domain: site.domain
        }
        for (let query of queries) {
            try {
                const results = await SiteSummaryReport.query(query);
                if (results.length === 0) continue;
                if (results.length > 1) throw Error(`SiteSummaryQuery "${query}" returned more than 1 row`)
                const [ result ] = results;
                siteSummary = {
                    ...siteSummary,
                    ...result
                }
            } catch {

            }
        }
        this.results.push(siteSummary)
    }

    static async runBatch(reports: SiteSummaryReport[]) {
        for (let report of reports) {
            await report.prep();
        }
        await SiteSummaryReport.forEachSite( async (site, i, sites) => {
            console.log(`${i + 1} / ${sites.length} Querying ${site.domain}...`)
            for (let report of reports) {
                await report.runForSite(site);
            }
        })
        for (let report of reports) {
            await report.export();
        }
    }

}