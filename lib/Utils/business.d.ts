<<<<<<< HEAD
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
/**
 * Uploads images not already uploaded to WA's servers
 */
export function uploadingNecessaryImagesOfProduct(product: any, waUploadToServer: any, timeoutMs?: number): Promise<any>;
export function parseCatalogNode(node: any): {
    products: any;
    nextPageCursor: any;
};
export function parseCollectionsNode(node: any): {
    collections: any;
};
export function parseOrderDetailsNode(node: any): {
    price: {
        total: number;
        currency: any;
    };
    products: any;
};
export function toProductNode(productId: any, product: any): {
    tag: string;
    attrs: {
        compliance_category: string;
        is_hidden: any;
    };
    content: {
        tag: string;
        attrs: {};
        content: any;
    }[];
};
export function parseProductNode(productNode: any): {
    id: any;
    imageUrls: {
        requested: any;
        original: any;
    };
    reviewStatus: {
        whatsapp: any;
    };
    availability: string;
    name: any;
    retailerId: any;
    url: any;
    description: any;
    price: number;
    currency: any;
    isHidden: boolean;
};
export function uploadingNecessaryImages(images: any, waUploadToServer: any, timeoutMs?: number): Promise<any[]>;
=======
import type { CatalogCollection, OrderDetails, Product, ProductCreate, ProductUpdate, WAMediaUpload, WAMediaUploadFunction } from '../Types/index.js';
import { type BinaryNode } from '../WABinary/index.js';
export declare const parseCatalogNode: (node: BinaryNode) => {
    products: Product[];
    nextPageCursor: string | undefined;
};
export declare const parseCollectionsNode: (node: BinaryNode) => {
    collections: CatalogCollection[];
};
export declare const parseOrderDetailsNode: (node: BinaryNode) => OrderDetails;
export declare const toProductNode: (productId: string | undefined, product: ProductCreate | ProductUpdate) => BinaryNode;
export declare const parseProductNode: (productNode: BinaryNode) => Product;
/**
 * Uploads images not already uploaded to WA's servers
 */
export declare function uploadingNecessaryImagesOfProduct<T extends ProductUpdate | ProductCreate>(product: T, waUploadToServer: WAMediaUploadFunction, timeoutMs?: number): Promise<T>;
/**
 * Uploads images not already uploaded to WA's servers
 */
export declare const uploadingNecessaryImages: (images: WAMediaUpload[], waUploadToServer: WAMediaUploadFunction, timeoutMs?: number) => Promise<{
    url: string;
}[]>;
>>>>>>> origin/main
