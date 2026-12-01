<<<<<<< HEAD
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
export class ObjectRepository {
    constructor(entities?: {});
    entityMap: Map<string, any>;
    findById(id: any): any;
    findAll(): any[];
    upsertById(id: any, entity: any): Map<string, any>;
    deleteById(id: any): boolean;
    count(): number;
    toJSON(): any[];
=======
export declare class ObjectRepository<T extends object> {
    readonly entityMap: Map<string, T>;
    constructor(entities?: Record<string, T>);
    findById(id: string): T | undefined;
    findAll(): T[];
    upsertById(id: string, entity: T): Map<string, T>;
    deleteById(id: string): boolean;
    count(): number;
    toJSON(): T[];
>>>>>>> origin/main
}
