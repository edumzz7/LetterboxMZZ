import { lazy, Suspense, type ComponentType } from "react";

/** Baixa o código da tela só quando ela é aberta, para o site iniciar mais leve. */
export function lazyScreen<Props extends object>(
  load: () => Promise<{ default: ComponentType<Props> }>,
) {
  const Screen = lazy(load) as unknown as ComponentType<Props>;
  return function LazyScreen(props: Props) {
    return (
      <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
        <Screen {...props} />
      </Suspense>
    );
  };
}
