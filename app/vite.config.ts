// SPDX-License-Identifier: MIT

import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  root: resolve(import.meta.dirname),
  publicDir: resolve(import.meta.dirname, "public"),
  plugins: [react()],
  build: { outDir: resolve(import.meta.dirname, "../dist"), emptyOutDir: true },
  server: { port: 5178 },
  preview: { port: 5179 },
});
