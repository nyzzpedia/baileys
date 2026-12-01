<<<<<<< HEAD
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
/**
 * Manages pre-key operations with proper concurrency control
 */
export class PreKeyManager {
    constructor(store: any, logger: any);
    store: any;
    logger: any;
    queues: Map<any, any>;
    /**
     * Get or create a queue for a specific key type
     */
    getQueue(keyType: any): any;
    /**
     * Process pre-key operations (updates and deletions)
     */
    processOperations(data: any, keyType: any, transactionCache: any, mutations: any, isInTransaction: any): Promise<any>;
    /**
     * Process deletions with validation
     */
    processDeletions(keyType: any, ids: any, transactionCache: any, mutations: any, isInTransaction: any): Promise<void>;
    /**
     * Validate and process pre-key deletions outside transactions
     */
    validateDeletions(data: any, keyType: any): Promise<any>;
=======
import type { SignalDataSet, SignalDataTypeMap, SignalKeyStore } from '../Types/index.js';
import type { ILogger } from './logger.js';
/**
 * Manages pre-key operations with proper concurrency control
 */
export declare class PreKeyManager {
    private readonly store;
    private readonly logger;
    private readonly queues;
    constructor(store: SignalKeyStore, logger: ILogger);
    /**
     * Get or create a queue for a specific key type
     */
    private getQueue;
    /**
     * Process pre-key operations (updates and deletions)
     */
    processOperations(data: SignalDataSet, keyType: keyof SignalDataTypeMap, transactionCache: SignalDataSet, mutations: SignalDataSet, isInTransaction: boolean): Promise<void>;
    /**
     * Process deletions with validation
     */
    private processDeletions;
    /**
     * Validate and process pre-key deletions outside transactions
     */
    validateDeletions(data: SignalDataSet, keyType: keyof SignalDataTypeMap): Promise<void>;
>>>>>>> origin/main
}
