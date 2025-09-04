import { createTunnel } from "tunnel-ssh";
import { readFileSync } from "fs";
import { Connection, createConnection } from "mysql";

let connectionPromise: Promise<Connection>;

export function getDBConnection() {
    if (!connectionPromise) connectionPromise = createDBConnection();
    return connectionPromise;
}

function createDBConnection() {
    return new Promise<Connection>(async resolve => {
        if (!process.env.SSH_PRIVATE_KEY_FILE_PATH) throw Error()
        if (!process.env.DB_PORT) throw Error()

        const port = Number(process.env.DB_PORT);

        const tunnelOptions = {
            autoClose: true,
        };

        const serverOptions = {
            port: port,
        };

        const sshOptions = {
            host: process.env.SSH_HOST,
            username: process.env.SSH_USERNAME,
            passphrase: process.env.SSH_PRIVATE_KEY_PASSPHRASE,
            privateKey: readFileSync(process.env.SSH_PRIVATE_KEY_FILE_PATH),
        };

        const forwardOptions = {
            srcAddr: "0.0.0.0",
            srcPort: port,
            dstAddr: process.env.DB_HOST,
            dstPort: port,
        };

        await createTunnel(
            tunnelOptions,
            serverOptions,
            sshOptions,
            forwardOptions
        );

        const mysql = createConnection({
            host: "localhost",
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: "sites",
            port: port,
        });

        mysql.connect();

        resolve(mysql);
    })
}
