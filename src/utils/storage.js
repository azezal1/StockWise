// Storage utility using window.localStorage
const STORAGE_KEYS = {
  PRODUCTS: 'stockwise_products',
  SALES: 'stockwise_sales',
  ADJUSTMENTS: 'stockwise_adjustments',
  SETTINGS: 'stockwise_settings',
};

export const storage = {
  getProducts: () => {
    const data = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    return data ? JSON.parse(data) : [];
  },
  
  setProducts: (products) => {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  },
  
  getSales: () => {
    const data = localStorage.getItem(STORAGE_KEYS.SALES);
    return data ? JSON.parse(data) : [];
  },
  
  setSales: (sales) => {
    localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(sales));
  },
  
  getAdjustments: () => {
    const data = localStorage.getItem(STORAGE_KEYS.ADJUSTMENTS);
    return data ? JSON.parse(data) : [];
  },
  
  setAdjustments: (adjustments) => {
    localStorage.setItem(STORAGE_KEYS.ADJUSTMENTS, JSON.stringify(adjustments));
  },
  
  getSettings: () => {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return data ? JSON.parse(data) : { 
      theme: 'light', 
      apiKey: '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' 
    };
  },
  
  setSettings: (settings) => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  },
};
