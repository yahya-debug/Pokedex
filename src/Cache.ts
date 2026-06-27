// Time-based in-memory cache that evicts stale entries on a fixed interval
export class Cache {
    #cache = new Map<string, CacheEntry<any>>;
    #reapIntervalId: NodeJS.Timeout | undefined = undefined;
    #interval: number; // TTL in milliseconds

    constructor(interval: number) {
        this.#interval = interval;
        this.#startReapLoop();
    }

    // stores a value under the given key with the current timestamp
    add<T>(key: string, val: T) {
        this.#cache.set(key, {createdAt: Date.now(), val: val});
    }

    // returns the cached value or undefined if the key is missing
    get<T>(key: string): T | undefined {
        return this.#cache.get(key)?.val as T | undefined;
    }

    // removes entries older than the configured interval
    #reap<T>() {
        for (const k of this.#cache.keys())
            if (this.#cache.get(k)?.createdAt! < Date.now() - this.#interval)
                this.#cache.delete(k);
    }

    #startReapLoop() {
        this.#reapIntervalId = setInterval(() => this.#reap(), this.#interval);
    }

    // call this in tests to prevent the interval from keeping the process alive
    stopReapLoop() {
        clearInterval(this.#reapIntervalId);
    }
}

type CacheEntry<T> = {
    createdAt: number;
    val: T;
}