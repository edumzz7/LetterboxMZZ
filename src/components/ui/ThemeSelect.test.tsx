import { fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, beforeEach, expect, it, vi } from "vitest";
import indexHtml from "../../../index.html?raw";
import ThemeSelect from "./ThemeSelect";

let systemIsLight = false;

beforeAll(() => {
  document.head.innerHTML = '<meta name="theme-color" content="" />';
  vi.stubGlobal("matchMedia", () => ({
    matches: systemIsLight,
    addEventListener: () => {},
  }));
  // O mesmo script que roda antes da primeira pintura.
  new Function(indexHtml.match(/<script>([\s\S]*?)<\/script>/)![1])();
});

beforeEach(() => localStorage.clear());

it("começa na Noturna e troca para a Matinê", () => {
  expect(document.documentElement.dataset.theme).toBe("dark");
  render(<ThemeSelect />);
  expect(screen.getByLabelText("Noturna")).toBeChecked();

  fireEvent.click(screen.getByLabelText("Matinê"));

  expect(screen.getByLabelText("Matinê")).toBeChecked();
  expect(document.documentElement.dataset.theme).toBe("light");
  expect(localStorage.getItem("cinerats-theme")).toBe("light");
});

it("Automático segue o aparelho", () => {
  systemIsLight = true;
  render(<ThemeSelect />);
  fireEvent.click(screen.getByLabelText("Automático"));
  expect(document.documentElement.dataset.theme).toBe("light");
});
