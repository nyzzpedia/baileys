<<<<<<< HEAD
/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
export namespace Browsers {
    function ubuntu(browser: any): any[];
    function macOS(browser: any): any[];
    function baileys(browser: any): any[];
    function windows(browser: any): any[];
    function android(browser: any): any[];
    function appropriate(browser: any): any[];
}
export function getPlatformId(browser: any): string;
=======
import type { BrowsersMap } from '../Types/index.js';
export declare const Browsers: BrowsersMap;
export declare const getPlatformId: (browser: string) => string;
>>>>>>> origin/main
