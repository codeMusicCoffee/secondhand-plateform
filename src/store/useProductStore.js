import { create } from 'zustand';
import { message } from 'antd';

// IndexedDB helper functions
const DB_NAME = 'ProductDB';
const STORE_NAME = 'products';
const DB_VERSION = 1;

// 默认产品数据
const defaultProducts = [
  {
    id: 'p-1',
    title: '显示器 + 键盘套装',
    price: 380,
    description: '公司闲置 24 寸显示器（含支架）+ 罗技键盘，九成新，自提优先。',
    contact: 'WeCom: lin.jie',
    image:
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=1200&q=80',
    sold: false,
    comments: [
      {
        id: 'c-1',
        author: 'Evan',
        content: '支持邮寄吗？',
        createdAt: '今天 09:12',
      },
    ],
  },
  {
    id: 'p-2',
    title: '人体工学椅',
    price: 520,
    description: '含腰托和头枕，原价 1500，坐垫稍有磨损，可开发票。',
    contact: '电话 138****8899',
    image:
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
    sold: true,
    comments: [
      {
        id: 'c-2',
        author: 'Mia',
        content: '已私聊～',
        createdAt: '昨天 18:04',
      },
    ],
  },
  {
    id: 'p-3',
    title: 'iPad Pro 11',
    price: 3200,
    description: '2021 款 128G，带妙控键盘，Apple Care+ 剩 4 个月。',
    contact: '邮箱: sherry@company.com',
    image:
      'https://images.unsplash.com/photo-1559163499-413811fb2344?auto=format&fit=crop&w=1200&q=80',
    sold: false,
    comments: [],
  },
];

// IndexedDB 操作函数
function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = (e) => resolve(e.target.result);
    request.onerror = (e) => reject(e.target.error);
  });
}

async function getAllProductsFromDB() {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const request = store.getAll();
      request.onsuccess = () => {
        let result = request.result;

        // 优化的排序逻辑：确保新增数据在前，默认数据在后
        result = result.slice().sort((a, b) => {
          // 判断是否为默认产品（静态ID如p-1, p-2, p-3）
          const isDefaultA = /^p-\d+$/.test(a.id);
          const isDefaultB = /^p-\d+$/.test(b.id);

          // 新增产品（含时间戳）和默认产品分开处理
          if (!isDefaultA && !isDefaultB) {
            // 两个都是新增产品，按时间戳排序
            try {
              const aTime = a.id.includes('-')
                ? parseInt(a.id.split('-')[1])
                : 0;
              const bTime = b.id.includes('-')
                ? parseInt(b.id.split('-')[1])
                : 0;
              return bTime - aTime; // 降序：新的在前
            } catch {
              return 0;
            }
          } else if (isDefaultA && !isDefaultB) {
            // a是默认产品，b是新增产品 => b在前
            return 1;
          } else if (!isDefaultA && isDefaultB) {
            // a是新增产品，b是默认产品 => a在前
            return -1;
          } else {
            // 两个都是默认产品，按数字ID排序（p-1, p-2, p-3）
            const aNum = parseInt(a.id.replace('p-', ''));
            const bNum = parseInt(b.id.replace('p-', ''));
            return aNum - bNum;
          }
        });

        resolve(result);
      };
      request.onerror = (e) => reject(e.target.error);
    });
  } catch (error) {
    console.error('Failed to get products from DB:', error);
    return [];
  }
}

async function saveProductToDB(product) {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const request = store.put(product);
      request.onsuccess = () => resolve(product);
      request.onerror = (e) => reject(e.target.error);
    });
  } catch (error) {
    console.error('Failed to save product to DB:', error);
    throw error;
  }
}

async function saveProductsToDB(products) {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.clear().onsuccess = () => {
        products.forEach((p) => store.put(p));
        tx.oncomplete = () => resolve();
        tx.onerror = (e) => reject(e.target.error);
      };
    });
  } catch (error) {
    console.error('Failed to save products to DB:', error);
    throw error;
  }
}

async function deleteAllProductsFromDB() {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const request = store.clear();
      request.onsuccess = () => resolve();
      request.onerror = (e) => reject(e.target.error);
    });
  } catch (error) {
    console.error('Failed to delete products from DB:', error);
    throw error;
  }
}

// 格式化时间为相对时间（如：刚刚、几分钟前、今天 HH:mm等）
function formatRelativeTime(date) {
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) {
    return '刚刚';
  } else if (diffMins < 60) {
    return `${diffMins}分钟前`;
  } else if (diffHours < 24) {
    return `${diffHours}小时前`;
  } else if (diffDays === 1) {
    return (
      '昨天 ' +
      date.toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit',
      })
    );
  } else if (diffDays === 2) {
    return (
      '前天 ' +
      date.toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit',
      })
    );
  } else if (diffDays < 7) {
    return `${diffDays}天前`;
  } else {
    return date.toLocaleDateString('zh-CN');
  }
}

// 初始化数据库：如果没有数据则存入默认数据
async function initializeDB() {
  try {
    // 检查数据库中是否有数据
    const existingProducts = await getAllProductsFromDB();

    // 如果数据库为空或没有产品数据，则存入默认数据
    if (!existingProducts || existingProducts.length === 0) {
      console.log('Initializing DB with default products...');
      await saveProductsToDB(defaultProducts);
      return [...defaultProducts];
    }

    return existingProducts;
  } catch (error) {
    console.error('Failed to initialize DB:', error);
    // 如果IndexedDB失败，返回默认数据
    return [...defaultProducts];
  }
}

// ID生成器 - 使用时间戳确保正确的排序
const getId = (prefix) => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substr(2, 9);
  return `${prefix}-${timestamp}-${random}`;
};

// 创建store
export const useProductStore = create((set, get) => {
  // 初始化状态
  const state = {
    products: [],
    loading: true,
    initialized: false,

    // 加载产品数据
    loadProducts: async () => {
      try {
        set({ loading: true });
        const products = await initializeDB();
        set({ products, loading: false, initialized: true });
      } catch (error) {
        console.error('Failed to load products:', error);
        set({
          products: [...defaultProducts],
          loading: false,
          initialized: true,
        });
        message.error('操作失败');
      }
    },

    // 添加新产品 - 确保新增数据在最前面
    addProduct: async (product) => {
      const newProduct = {
        id: getId('p'),
        sold: false,
        comments: [],
        ...product,
      };

      try {
        // 获取当前产品列表，确保新增的放在最前面
        const currentProducts = get().products;

        // 确保新增数据在最前面
        const updatedProducts = [newProduct, ...currentProducts];

        // 更新内存状态
        set({ products: updatedProducts });

        // 异步保存到数据库
        await saveProductsToDB(updatedProducts);

        message.success('操作成功');
        return newProduct;
      } catch (error) {
        console.error('Failed to add product:', error);
        // 回滚到之前的状态
        set({ products: get().products });
        message.error('操作失败');
        throw error;
      }
    },

    // 切换售出状态
    toggleSold: async (productId) => {
      const currentProducts = get().products;
      const updatedProducts = currentProducts.map((item) =>
        item.id === productId ? { ...item, sold: !item.sold } : item
      );

      try {
        set({ products: updatedProducts });
        await saveProductsToDB(updatedProducts);
        message.success('操作成功');
      } catch (error) {
        console.error('Failed to toggle sold status:', error);
        set({ products: currentProducts });
        message.error('操作失败');
        throw error;
      }
    },
    // 删除商品
    deleteProduct: async (productId) => {
      const currentProducts = get().products;
      const updatedProducts = currentProducts.filter(
        (item) => item.id !== productId
      );

      try {
        set({ products: updatedProducts });
        await saveProductsToDB(updatedProducts);
        message.success('删除成功');
      } catch (error) {
        console.error('Failed to delete product:', error);
        set({ products: currentProducts });
        message.error('删除失败');
        throw error;
      }
    },
    // 添加评论 - 修复时间格式问题
    addComment: async (productId, comment) => {
      const currentProducts = get().products;
      const now = new Date();
      const newComment = {
        id: getId('c'),
        createdAt: formatRelativeTime(now), // 使用相对时间格式
        ...comment,
      };

      const updatedProducts = currentProducts.map((item) =>
        item.id === productId
          ? {
              ...item,
              comments: [...item.comments, newComment],
            }
          : item
      );

      try {
        // 立即更新UI
        set({ products: updatedProducts });

        // 异步保存到数据库
        await saveProductsToDB(updatedProducts);

        message.success('操作成功');
        return newComment;
      } catch (error) {
        console.error('Failed to add comment:', error);
        // 回滚到之前的状态
        set({ products: currentProducts });
        message.error('操作失败');
        throw error;
      }
    },

    // 根据ID获取产品
    getProductById: (productId) =>
      get().products.find((item) => item.id === productId) ?? null,

    // 重新加载产品数据
    reloadProducts: async () => {
      try {
        set({ loading: true });
        const products = await getAllProductsFromDB();
        set({ products, loading: false });
        message.success('操作成功');
      } catch (error) {
        console.error('Failed to reload products:', error);
        set({ loading: false });
        message.error('操作失败');
      }
    },

    // 重置为默认数据
    resetProducts: async () => {
      try {
        set({ loading: true });
        await deleteAllProductsFromDB();
        await saveProductsToDB(defaultProducts);
        set({ products: [...defaultProducts], loading: false });
        message.success('操作成功');
      } catch (error) {
        console.error('Failed to reset products:', error);
        set({ loading: false });
        message.error('操作失败');
      }
    },
  };

  // 自动初始化加载数据
  state.loadProducts();

  return state;
});
