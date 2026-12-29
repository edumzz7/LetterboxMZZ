import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import AuthScreen from "./AuthScreen";

const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe("AuthScreen no cadastro", () => {
  it("mostra a senha e só cria a conta com senhas iguais", () => {
    const onRegister = vi.fn().mockResolvedValue(undefined);
    render(
      <AuthScreen
        initialMode="register"
        onLogin={vi.fn()}
        onRegister={onRegister}
        error={null}
        isPending={false}
      />,
    );
    type("Username", "maria");
    type("E-mail", "maria@example.com");
    type("Senha", "segredo1");
    type("Confirmar senha", "segredo2");

    expect(screen.getByRole("alert")).toHaveTextContent("não coincidem");
    expect(screen.getByRole("button", { name: "Criar conta" })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "Mostrar senha" }));
    expect(screen.getByLabelText("Senha")).toHaveAttribute("type", "text");

    type("Confirmar senha", "segredo1");
    fireEvent.click(screen.getByRole("button", { name: "Criar conta" }));
    expect(onRegister).toHaveBeenCalledWith(
      "maria",
      "maria@example.com",
      "segredo1",
    );
  });
});
