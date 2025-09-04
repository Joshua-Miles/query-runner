import { mkdir, stat } from 'fs/promises';
import { join, sep } from 'path';

export async function ensureDirectory(directory: string) {
    if (await folderExists(directory)) return;

    const segments = directory.split(sep).filter(segment => segment.length !== 0);
    let path = '/' + segments.shift()
    if (!path) return;
    do {
        if (!await folderExists(path)) {
            await mkdir(path)
        }

        let nextSegment = segments.shift();

        if (!nextSegment) return;

        path = join(path, nextSegment);
    } while (true)
}

async function folderExists(directory: string) {
    try {
        await stat(directory)
        return true;
    } catch {
        return false;
    }
}