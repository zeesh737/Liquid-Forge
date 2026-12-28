import "dotenv/config";
export default {
  server: {
    proxy: { "/api": "http://127.0.0.1:" + (process.env.PORT || 3001) },
  },
};
