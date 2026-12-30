export function getErrorMessage(err, fallback = 'Something went wrong.') {
      const data = err?.response?.data;
      if (!data) return fallback;
      if (typeof data === 'string') return data;
      if (data.detail) return data.detail;                                                                         
      if (Array.isArray(data)) return data[0] || fallback;
  
      const firstKey = Object.keys(data)[0];
      if (firstKey) {
        const val = data[firstKey];
        if (Array.isArray(val)) return val[0];
        if (typeof val === 'string') return val;
      }
      return fallback;
    }
