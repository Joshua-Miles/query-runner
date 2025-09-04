
### Installation
* Run `npm install`
* Create a `.env` file
    * Set all of the values identified in .env.sample

### Writing Queries
* Write SQL in query.sql
* Seperate multiple queries using `;`
* Make sure each query aliases results with different columnn names, or else the later queries will overwrite the earlier ones.

### Test Queries:
To test a query against a single site:
* Edit query.sql
* Run `SITE=<sitename> npm test`
* The query results should be saved to your desktop

### Running Queries on All Sites:
To test a query against a single site:
* Edit query.sql
* Run `npm start`
* The query results should be saved to your desktop
