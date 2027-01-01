/**
 * Test data for the live store. Products were chosen on 7 Dec 2026 as long-standing catalogue
 * items; if one is delisted, replace it here (the tests read nothing else from this file).
 */
export const PRODUCTS = {
  /** Single-variant product, used for details and the add-to-cart attempt. */
  simple: {
    code: 'E4RK2GV',
    path: '/p/E4RK2GV-einhell-tc-av-2032-dw-usisavac-za-pepeo-850-w',
    name: 'Einhell TC-AV 2032 DW usisavač za pepeo, 850 W',
  },
  /** Product with four size variants (radio buttons 3, 4, 5, 6). */
  withVariants: {
    code: 'G62ADD4',
    path: '/p/G62ADD4-pampers-active-baby-pelene-mjesecno-pakovanje',
    variants: ['3', '4', '5', '6'],
  },
  /** Well-formed product URL whose code does not exist. */
  missingPath: '/p/ZZZZZZZ-ovaj-proizvod-ne-postoji',
};

/** Leaf category with fewer than one page of products (all of them fit on page 1). */
export const CATEGORY = { path: '/c/usisivac-za-pepeo', name: 'Usisivač za pepeo' };

/** "lego" spans 17 pages (774 products on 7 Dec 2026); used for the pagination boundaries. */
export const PAGED_QUERY = { term: 'lego', lastPage: 17 };
