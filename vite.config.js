import "dotenv/config";
export default {
  preview: { proxy: {} },
  server: {
    proxy: { "/api": "http://127.0.0.1:" + (process.env.PORT || 3001) },
  },
};
