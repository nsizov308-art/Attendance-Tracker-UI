import react from "@vitejs/plugin-react";
export default {
  plugins: [react()],
  server: { strictPort: true },
  preview: { port: 5173, strictPort: true },
};
