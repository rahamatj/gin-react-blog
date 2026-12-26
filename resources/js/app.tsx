import { createInertiaApp } from "@inertiajs/react";
import type { Page } from "@inertiajs/core";
import { createRoot } from "react-dom/client";
import type { ComponentType } from "react";
import "./app.css";

function getInitialPage(): Page {
  const root = document.getElementById("app");
  const pageJson = root?.dataset.page;

  if (!pageJson) {
    throw new Error("The Inertia page payload was not found.");
  }

  return JSON.parse(pageJson) as Page;
}

createInertiaApp({
  page: getInitialPage(),
  resolve: (name) => {
    const pages = import.meta.glob("./Pages/**/*.tsx", {
      eager: true,
    }) as Record<string, { default: ComponentType }>;
    const page = pages[`./Pages/${name}.tsx`];

    if (!page) {
      throw new Error(`Unknown Inertia page: ${name}`);
    }

    return page;
  },
  setup({ el, App, props }) {
    if (!el) {
      throw new Error("The Inertia root element was not found.");
    }
    createRoot(el).render(<App {...props} />);
  },
});
