// aproveitado do refract
import { defineConfig } from "vite";

// no github actions a base vira "/nome-do-repo/" (ver .github/workflows/deploy.yml)
export default defineConfig({
  base: process.env.VITE_BASE ?? "/",
});
