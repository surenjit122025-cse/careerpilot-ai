const formatTime = () => new Date().toISOString();

export const logger = {
  info: (message, meta = {}) => {
    console.log(`[${formatTime()}] [INFO] ${message}`, Object.keys(meta).length ? meta : '');
  },
  warn: (message, meta = {}) => {
    console.warn(`[${formatTime()}] [WARN] ${message}`, Object.keys(meta).length ? meta : '');
  },
  error: (message, meta = {}) => {
    console.error(`[${formatTime()}] [ERROR] ${message}`, Object.keys(meta).length ? meta : '');
  },
  debug: (message, meta = {}) => {
    if (process.env.NODE_ENV !== 'production') {
      console.debug(`[${formatTime()}] [DEBUG] ${message}`, Object.keys(meta).length ? meta : '');
    }
  },
};
